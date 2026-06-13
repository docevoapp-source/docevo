import { Paths, File, Directory } from 'expo-file-system';
import { generateId, getDb } from './database';

const getImageDir = (): Directory => {
  return new Directory(Paths.document, 'images');
};

const ensureDir = (): void => {
  const dir = getImageDir();
  if (!dir.exists) {
    dir.create();
  }
};

export interface StoredImage {
  id: string;
  tenantId: string;
  purpose: 'logo' | 'section' | 'template';
  refId: string | null;
  localUri: string;
  createdAt: string;
}

interface ImageRow {
  id: string;
  tenant_id: string;
  purpose: string;
  ref_id: string | null;
  local_uri: string;
  created_at: string;
}

const mapRow = (row: ImageRow): StoredImage => ({
  id: row.id,
  tenantId: row.tenant_id,
  purpose: row.purpose as StoredImage['purpose'],
  refId: row.ref_id,
  localUri: row.local_uri,
  createdAt: row.created_at,
});

export const saveImageLocally = async (
  sourceUri: string,
  tenantId: string,
  purpose: StoredImage['purpose'],
  refId?: string | null,
): Promise<StoredImage> => {
  ensureDir();

  const id = generateId();
  const ext = sourceUri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const filename = `${id}.${ext}`;

  const source = new File(sourceUri);
  const dest = new File(getImageDir(), filename);
  source.copy(dest);

  const destUri = dest.uri;
  const now = new Date().toISOString();
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO images (id, tenant_id, purpose, ref_id, local_uri, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, tenantId, purpose, refId ?? null, destUri, now],
  );

  return { id, tenantId, purpose, refId: refId ?? null, localUri: destUri, createdAt: now };
};

export const getStoredImage = async (id: string): Promise<StoredImage | null> => {
  const db = await getDb();
  const row = await db.getFirstAsync<ImageRow>(
    'SELECT * FROM images WHERE id = ?',
    [id],
  );
  return row ? mapRow(row) : null;
};

export const getImageByPurpose = async (
  tenantId: string,
  purpose: StoredImage['purpose'],
  refId?: string | null,
): Promise<StoredImage | null> => {
  const db = await getDb();
  const row = refId
    ? await db.getFirstAsync<ImageRow>(
        'SELECT * FROM images WHERE tenant_id = ? AND purpose = ? AND ref_id = ? ORDER BY created_at DESC LIMIT 1',
        [tenantId, purpose, refId],
      )
    : await db.getFirstAsync<ImageRow>(
        'SELECT * FROM images WHERE tenant_id = ? AND purpose = ? AND ref_id IS NULL ORDER BY created_at DESC LIMIT 1',
        [tenantId, purpose],
      );
  return row ? mapRow(row) : null;
};

export const deleteStoredImage = async (id: string): Promise<void> => {
  const db = await getDb();
  const row = await db.getFirstAsync<ImageRow>(
    'SELECT * FROM images WHERE id = ?',
    [id],
  );
  if (row) {
    try {
      const file = new File(row.local_uri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // file already gone
    }
    await db.runAsync('DELETE FROM images WHERE id = ?', [id]);
  }
};

export const deleteImagesByRef = async (
  purpose: StoredImage['purpose'],
  refId: string,
): Promise<void> => {
  const db = await getDb();
  const rows = await db.getAllAsync<ImageRow>(
    'SELECT * FROM images WHERE purpose = ? AND ref_id = ?',
    [purpose, refId],
  );
  for (const row of rows) {
    try {
      const file = new File(row.local_uri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // file already gone
    }
  }
  await db.runAsync(
    'DELETE FROM images WHERE purpose = ? AND ref_id = ?',
    [purpose, refId],
  );
};
