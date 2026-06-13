import { createClient } from '@supabase/supabase-js';
import { log } from '../ui/logger.js';
import { startSpinner, stopSpinner } from '../ui/spinner.js';

let client = null;

export function getClient(config) {
  if (client) return client;
  if (!config.supabase.url || !config.supabase.serviceRoleKey) {
    throw new Error('Supabase not configured. Run: devo db setup');
  }
  client = createClient(config.supabase.url, config.supabase.serviceRoleKey);
  return client;
}

export async function testConnection(config) {
  const sb = getClient(config);
  const { data, error } = await sb.from('information_schema.tables').select('table_name').limit(1);
  // Fallback: try a simple RPC or query
  if (error) {
    // Try a raw query approach
    const { error: err2 } = await sb.rpc('get_tenant_id');
    if (err2 && !err2.message.includes('get_tenant_id')) {
      throw new Error(`Connection failed: ${err2.message}`);
    }
  }
  return true;
}

export async function getTableCount(config) {
  const sb = getClient(config);
  try {
    const { data, error } = await sb
      .from('pg_catalog.pg_tables')
      .select('tablename')
      .eq('schemaname', 'public');
    if (error) return null;
    return data?.length || null;
  } catch {
    return null;
  }
}

export async function ensureBuildsTable(config) {
  const sb = getClient(config);
  const table = config.supabase.buildsTable || 'app_builds';

  // Check if table exists by trying to query it
  const { error } = await sb.from(table).select('id').limit(1);

  if (error && error.code === '42P01') {
    // Table doesn't exist — create it
    const { error: createErr } = await sb.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS ${table} (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          version text NOT NULL,
          version_code integer NOT NULL DEFAULT 1,
          platform text NOT NULL DEFAULT 'android',
          build_type text NOT NULL DEFAULT 'release',
          file_name text NOT NULL,
          file_size bigint,
          download_url text,
          gdrive_file_id text,
          s3_key text,
          commit_sha text,
          branch text,
          changelog text,
          built_by text DEFAULT 'devo-cli',
          built_at timestamptz NOT NULL DEFAULT now(),
          created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS idx_${table}_version ON ${table}(version);
      `,
    });

    if (createErr) {
      log.warn(`Could not auto-create ${table} table. Create it manually in Supabase SQL editor.`);
      return false;
    }
    log.ok(`Created ${table} table`);
  }

  return true;
}

export async function insertBuild(config, buildData) {
  const sb = getClient(config);
  const table = config.supabase.buildsTable || 'app_builds';

  const { data, error } = await sb
    .from(table)
    .insert({
      version: buildData.version,
      version_code: buildData.versionCode || 1,
      platform: buildData.platform || 'android',
      build_type: buildData.buildType || 'release',
      file_name: buildData.fileName,
      file_size: buildData.fileSize || null,
      download_url: buildData.downloadUrl || null,
      gdrive_file_id: buildData.gdriveFileId || null,
      s3_key: buildData.s3Key || null,
      commit_sha: buildData.commitSha || null,
      branch: buildData.branch || null,
      changelog: buildData.changelog || null,
      built_by: 'devo-cli',
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save build record: ${error.message}`);
  }

  return data;
}

export async function getBuilds(config, limit = 10) {
  const sb = getClient(config);
  const table = config.supabase.buildsTable || 'app_builds';

  const { data, error } = await sb
    .from(table)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) return [];
  return data || [];
}

export function isConfigured(config) {
  return !!(config.supabase.url && config.supabase.serviceRoleKey);
}
