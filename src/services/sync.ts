import { supabase } from './supabase';
import {
  getDirtyQueue,
  clearDirtyQueue,
  getDb,
} from './database';
import type { DirtyQueueEntry } from './database';

const BATCH_SIZE = 50;

const TABLE_MAP: Record<string, string> = {
  tenants: 'tenants',
  folders: 'folders',
  templates: 'templates',
  documents: 'documents',
  number_sequences: 'number_sequences',
  term_sets: 'term_sets',
  exported_files: 'exported_files',
  notifications: 'notifications',
};

export const pushChanges = async (): Promise<number> => {
  const queue = await getDirtyQueue();
  if (queue.length === 0) return 0;

  const batches: DirtyQueueEntry[][] = [];
  for (let i = 0; i < queue.length; i += BATCH_SIZE) {
    batches.push(queue.slice(i, i + BATCH_SIZE));
  }

  let pushed = 0;
  for (const batch of batches) {
    const clearedIds: string[] = [];

    for (const entry of batch) {
      const table = TABLE_MAP[entry.tableName];
      if (!table) {
        clearedIds.push(entry.id);
        continue;
      }

      try {
        const row = JSON.parse(entry.data) as Record<string, unknown>;

        if (entry.deletedAt) {
          await supabase
            .from(table)
            .update({ deleted_at: entry.deletedAt, updated_at: new Date().toISOString() })
            .eq('id', entry.rowId);
        } else {
          await supabase.from(table).upsert(row);
        }

        clearedIds.push(entry.id);
        pushed++;
      } catch {
        // Skip failed — will retry next cycle
      }
    }

    if (clearedIds.length > 0) {
      await clearDirtyQueue(clearedIds);
    }
  }

  return pushed;
};

interface SyncCursor {
  tableName: string;
  lastSyncedAt: string;
}

const getSyncCursors = async (): Promise<Map<string, string>> => {
  const db = await getDb();
  const rows = await db.getAllAsync<{ table_name: string; last_synced_at: string }>(
    `SELECT table_name, last_synced_at FROM sync_cursors`
  );
  const map = new Map<string, string>();
  for (const r of rows) {
    map.set(r.table_name, r.last_synced_at);
  }
  return map;
};

const updateSyncCursor = async (tableName: string, timestamp: string): Promise<void> => {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO sync_cursors (table_name, last_synced_at, device_id)
     VALUES (?, ?, 'local')
     ON CONFLICT(table_name) DO UPDATE SET last_synced_at = ?`,
    [tableName, timestamp, timestamp]
  );
};

export const pullChanges = async (tenantId: string): Promise<number> => {
  const cursors = await getSyncCursors();
  let pulled = 0;

  for (const [localTable, remoteTable] of Object.entries(TABLE_MAP)) {
    if (localTable === 'tenants') continue;

    const cursor = cursors.get(localTable) ?? '1970-01-01T00:00:00Z';

    try {
      const { data, error } = await supabase
        .from(remoteTable)
        .select('*')
        .eq('tenant_id', tenantId)
        .gt('updated_at', cursor)
        .order('updated_at', { ascending: true })
        .limit(200);

      if (error || !data || data.length === 0) continue;

      const db = await getDb();
      for (const row of data as Record<string, unknown>[]) {
        await upsertLocalRow(db, localTable, row);
        pulled++;
      }

      const lastUpdated = (data[data.length - 1] as Record<string, unknown>)['updated_at'] as string;
      await updateSyncCursor(localTable, lastUpdated);
    } catch {
      // Skip this table, try others
    }
  }

  return pulled;
};

const upsertLocalRow = async (
  db: Awaited<ReturnType<typeof getDb>>,
  table: string,
  row: Record<string, unknown>,
): Promise<void> => {
  const id = row['id'] as string;
  if (!id) return;

  const existing = await db.getFirstAsync<{ id: string; updated_at: string }>(
    `SELECT id, updated_at FROM ${table} WHERE id = ?`,
    [id]
  );

  if (existing) {
    const localTime = new Date(existing.updated_at).getTime();
    const remoteTime = new Date(row['updated_at'] as string).getTime();
    if (remoteTime <= localTime) return;
  }

  const columns = Object.keys(row);
  const snakeColumns = columns.map(toSnakeCase);
  const placeholders = columns.map(() => '?').join(', ');
  const values = columns.map((c) => {
    const v = row[c];
    if (v === null || v === undefined) return null;
    if (typeof v === 'object') return JSON.stringify(v);
    return v;
  });

  const updateClause = snakeColumns
    .filter((c) => c !== 'id')
    .map((c) => `${c} = excluded.${c}`)
    .join(', ');

  await db.runAsync(
    `INSERT INTO ${table} (${snakeColumns.join(', ')}) VALUES (${placeholders})
     ON CONFLICT(id) DO UPDATE SET ${updateClause}`,
    values as (string | number | null)[]
  );
};

const toSnakeCase = (s: string): string =>
  s.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);

export const syncAll = async (tenantId: string): Promise<{ pushed: number; pulled: number }> => {
  const pushed = await pushChanges();
  const pulled = await pullChanges(tenantId);
  return { pushed, pulled };
};
