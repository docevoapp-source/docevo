// ──────────────────────────────────────────────
// DocCraft — SQLite Database Layer
// ──────────────────────────────────────────────

import * as SQLite from 'expo-sqlite';
import type {
  Tenant,
  Folder,
  Template,
  TemplateCollection,
  Document as AppDocument,
  ExportedFile,
  NumberSequence,
  TermSet,
  Notification as AppNotification,
  ComponentType,
  ComponentPreset,
  BlockStyleOverrides,
  FieldSchemaDef,
  ComponentCategory,
} from '../types';

// ── Singleton Connection ──────────────────────

let db: SQLite.SQLiteDatabase | null = null;

export const getDb = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('doccraft.db');
  }
  return db;
};

// ── ID Generator ──────────────────────────────

export const generateId = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ── Schema & Migrations ───────────────────────

const CREATE_TABLES = `
  CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    industry_pack_id TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    gst_no TEXT NOT NULL,
    pan_no TEXT NOT NULL,
    logo_uri TEXT NOT NULL,
    brand_color TEXT NOT NULL,
    default_theme_json TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'trial',
    trial_ends_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS folders (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    parent_id TEXT,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS template_collections (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL DEFAULT 'folder',
    color TEXT NOT NULL DEFAULT '#2F5AF3',
    source TEXT NOT NULL DEFAULT 'custom',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    icon TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    source TEXT NOT NULL,
    collection_id TEXT,
    base_template_id TEXT,
    industry_pack_id TEXT,
    theme_json TEXT NOT NULL,
    sections_json TEXT NOT NULL,
    numbering_key TEXT,
    thumbnail_uri TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    folder_id TEXT,
    template_id TEXT,
    template_name TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    doc_number TEXT,
    client_name TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    theme_json TEXT NOT NULL,
    sections_json TEXT NOT NULL,
    total_amount REAL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS exported_files (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    document_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    exported_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS number_sequences (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    prefix TEXT NOT NULL,
    include_year INTEGER NOT NULL DEFAULT 1,
    next_number INTEGER NOT NULL DEFAULT 1,
    padding INTEGER NOT NULL DEFAULT 3,
    UNIQUE(tenant_id, doc_type)
  );

  CREATE TABLE IF NOT EXISTS term_sets (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    terms_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    type TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    read_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS component_types (
    id TEXT PRIMARY KEY NOT NULL,
    label TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'content',
    field_schema_json TEXT NOT NULL DEFAULT '[]',
    default_preset_id TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_system INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS component_presets (
    id TEXT PRIMARY KEY NOT NULL,
    component_type_id TEXT NOT NULL,
    tenant_id TEXT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    layout TEXT NOT NULL DEFAULT 'default',
    style_json TEXT NOT NULL DEFAULT '{}',
    options_json TEXT NOT NULL DEFAULT '{}',
    thumbnail_uri TEXT,
    is_default INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS images (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    purpose TEXT NOT NULL,
    ref_id TEXT,
    local_uri TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS custom_theme_presets (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    tokens_json TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS dirty_queue (
    id TEXT PRIMARY KEY NOT NULL,
    table_name TEXT NOT NULL,
    row_id TEXT NOT NULL,
    data TEXT NOT NULL,
    deleted_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sync_cursors (
    table_name TEXT PRIMARY KEY NOT NULL,
    last_synced_at TEXT NOT NULL,
    device_id TEXT NOT NULL DEFAULT 'local'
  );

  CREATE INDEX IF NOT EXISTS idx_documents_folder
    ON documents(tenant_id, folder_id, deleted_at);

  CREATE INDEX IF NOT EXISTS idx_documents_status
    ON documents(tenant_id, status);

  CREATE INDEX IF NOT EXISTS idx_folders_parent
    ON folders(tenant_id, parent_id);

  CREATE INDEX IF NOT EXISTS idx_presets_type_tenant
    ON component_presets(component_type_id, tenant_id, deleted_at);

  CREATE INDEX IF NOT EXISTS idx_component_types_category
    ON component_types(category, deleted_at);
`;

export const initDatabase = async (): Promise<void> => {
  const database = await getDb();
  await database.execAsync(CREATE_TABLES);
};

export const runMigrations = async (): Promise<void> => {
  const database = await getDb();
  try {
    await database.execAsync('ALTER TABLE templates ADD COLUMN collection_id TEXT;');
  } catch {
    // Column already exists — ignore
  }
  try {
    await database.execAsync('ALTER TABLE templates ADD COLUMN category_id TEXT;');
  } catch {
    // Column already exists — ignore
  }
};

// ── Row ↔ Entity Mappers ──────────────────────

interface TenantRow {
  id: string;
  name: string;
  industry_pack_id: string;
  owner_name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  gst_no: string;
  pan_no: string;
  logo_uri: string;
  brand_color: string;
  default_theme_json: string;
  plan: string;
  trial_ends_at: string;
  created_at: string;
  updated_at: string;
}

interface FolderRow {
  id: string;
  tenant_id: string;
  parent_id: string | null;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface TemplateRow {
  id: string;
  tenant_id: string;
  name: string;
  subtitle: string;
  icon: string;
  doc_type: string;
  source: string;
  collection_id: string | null;
  base_template_id: string | null;
  industry_pack_id: string | null;
  theme_json: string;
  sections_json: string;
  numbering_key: string | null;
  thumbnail_uri: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface TemplateCollectionRow {
  id: string;
  tenant_id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  source: string;
  position: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface DocumentRow {
  id: string;
  tenant_id: string;
  folder_id: string | null;
  template_id: string | null;
  template_name: string;
  doc_type: string;
  doc_number: string | null;
  client_name: string | null;
  status: string;
  theme_json: string;
  sections_json: string;
  total_amount: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface ExportedFileRow {
  id: string;
  tenant_id: string;
  document_id: string;
  file_name: string;
  file_path: string;
  exported_at: string;
}

interface NumberSequenceRow {
  id: string;
  tenant_id: string;
  doc_type: string;
  prefix: string;
  include_year: number;
  next_number: number;
  padding: number;
}

interface TermSetRow {
  id: string;
  tenant_id: string;
  name: string;
  terms_json: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface NotificationRow {
  id: string;
  tenant_id: string;
  type: string;
  payload_json: string;
  read_at: string | null;
  created_at: string;
}

const mapTenantRow = (row: TenantRow): Tenant => ({
  id: row.id,
  name: row.name,
  industryPackId: row.industry_pack_id,
  ownerName: row.owner_name,
  email: row.email,
  phone: row.phone,
  city: row.city,
  address: row.address,
  gstNo: row.gst_no,
  panNo: row.pan_no,
  logoUri: row.logo_uri,
  brandColor: row.brand_color,
  defaultThemeJson: row.default_theme_json,
  plan: row.plan as Tenant['plan'],
  trialEndsAt: row.trial_ends_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapFolderRow = (row: FolderRow): Folder => ({
  id: row.id,
  tenantId: row.tenant_id,
  parentId: row.parent_id,
  name: row.name,
  color: row.color,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const mapTemplateRow = (row: TemplateRow): Template => ({
  id: row.id,
  tenantId: row.tenant_id,
  name: row.name,
  subtitle: row.subtitle,
  icon: row.icon,
  docType: row.doc_type as Template['docType'],
  source: row.source as Template['source'],
  collectionId: row.collection_id,
  baseTemplateId: row.base_template_id ?? undefined,
  industryPackId: row.industry_pack_id ?? undefined,
  theme: JSON.parse(row.theme_json),
  sections: JSON.parse(row.sections_json),
  numberingKey: row.numbering_key ?? undefined,
  thumbnailUri: row.thumbnail_uri ?? undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const mapCollectionRow = (row: TemplateCollectionRow): TemplateCollection => ({
  id: row.id,
  tenantId: row.tenant_id,
  name: row.name,
  description: row.description,
  icon: row.icon,
  color: row.color,
  source: row.source as TemplateCollection['source'],
  position: row.position,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const mapDocumentRow = (row: DocumentRow): AppDocument => ({
  id: row.id,
  tenantId: row.tenant_id,
  folderId: row.folder_id,
  templateId: row.template_id,
  templateName: row.template_name,
  docType: row.doc_type as AppDocument['docType'],
  docNumber: row.doc_number,
  clientName: row.client_name,
  status: row.status as AppDocument['status'],
  theme: JSON.parse(row.theme_json),
  sections: JSON.parse(row.sections_json),
  totalAmount: row.total_amount,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const mapExportedFileRow = (row: ExportedFileRow): ExportedFile => ({
  id: row.id,
  tenantId: row.tenant_id,
  documentId: row.document_id,
  fileName: row.file_name,
  filePath: row.file_path,
  exportedAt: row.exported_at,
});

const mapNumberSequenceRow = (row: NumberSequenceRow): NumberSequence => ({
  id: row.id,
  tenantId: row.tenant_id,
  docType: row.doc_type as NumberSequence['docType'],
  prefix: row.prefix,
  includeYear: row.include_year === 1,
  nextNumber: row.next_number,
  padding: row.padding,
});

const mapTermSetRow = (row: TermSetRow): TermSet => ({
  id: row.id,
  tenantId: row.tenant_id,
  name: row.name,
  terms: JSON.parse(row.terms_json),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const mapNotificationRow = (row: NotificationRow): AppNotification => ({
  id: row.id,
  tenantId: row.tenant_id,
  type: row.type,
  payload: JSON.parse(row.payload_json),
  readAt: row.read_at,
  createdAt: row.created_at,
});

// ── Tenants ───────────────────────────────────

export const getTenant = async (): Promise<Tenant | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<TenantRow>(
    'SELECT * FROM tenants LIMIT 1'
  );
  return row ? mapTenantRow(row) : null;
};

export const saveTenant = async (t: Tenant): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO tenants (
      id, name, industry_pack_id, owner_name, email, phone, city, address,
      gst_no, pan_no, logo_uri, brand_color, default_theme_json, plan,
      trial_ends_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      industry_pack_id = excluded.industry_pack_id,
      owner_name = excluded.owner_name,
      email = excluded.email,
      phone = excluded.phone,
      city = excluded.city,
      address = excluded.address,
      gst_no = excluded.gst_no,
      pan_no = excluded.pan_no,
      logo_uri = excluded.logo_uri,
      brand_color = excluded.brand_color,
      default_theme_json = excluded.default_theme_json,
      plan = excluded.plan,
      trial_ends_at = excluded.trial_ends_at,
      updated_at = excluded.updated_at`,
    [
      t.id,
      t.name,
      t.industryPackId,
      t.ownerName,
      t.email,
      t.phone,
      t.city,
      t.address,
      t.gstNo,
      t.panNo,
      t.logoUri,
      t.brandColor,
      t.defaultThemeJson,
      t.plan,
      t.trialEndsAt,
      t.createdAt,
      t.updatedAt,
    ]
  );
};

// ── Folders ───────────────────────────────────

export const getFolders = async (
  tenantId: string,
  parentId?: string | null
): Promise<Folder[]> => {
  const database = await getDb();
  const rows = parentId === undefined
    ? await database.getAllAsync<FolderRow>(
        `SELECT * FROM folders
         WHERE tenant_id = ? AND deleted_at IS NULL
         ORDER BY name ASC`,
        [tenantId]
      )
    : parentId === null
      ? await database.getAllAsync<FolderRow>(
          `SELECT * FROM folders
           WHERE tenant_id = ? AND parent_id IS NULL AND deleted_at IS NULL
           ORDER BY name ASC`,
          [tenantId]
        )
      : await database.getAllAsync<FolderRow>(
          `SELECT * FROM folders
           WHERE tenant_id = ? AND parent_id = ? AND deleted_at IS NULL
           ORDER BY name ASC`,
          [tenantId, parentId]
        );
  return rows.map(mapFolderRow);
};

export const getFolder = async (id: string): Promise<Folder | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<FolderRow>(
    'SELECT * FROM folders WHERE id = ? AND deleted_at IS NULL',
    [id]
  );
  return row ? mapFolderRow(row) : null;
};

export const saveFolder = async (f: Folder): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO folders (
      id, tenant_id, parent_id, name, color, created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      parent_id = excluded.parent_id,
      name = excluded.name,
      color = excluded.color,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    [
      f.id,
      f.tenantId,
      f.parentId,
      f.name,
      f.color,
      f.createdAt,
      f.updatedAt,
      f.deletedAt,
    ]
  );
};

export const deleteFolder = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE folders SET deleted_at = ?, updated_at = ? WHERE id = ?',
    [now, now, id]
  );
};

// ── Templates ─────────────────────────────────

export const getTemplates = async (
  tenantId: string,
  collectionId?: string | null
): Promise<Template[]> => {
  const database = await getDb();
  let query: string;
  let params: (string | null)[];
  if (collectionId === undefined) {
    query = 'SELECT * FROM templates WHERE tenant_id = ? AND deleted_at IS NULL ORDER BY name ASC';
    params = [tenantId];
  } else if (collectionId === null) {
    query = 'SELECT * FROM templates WHERE tenant_id = ? AND collection_id IS NULL AND deleted_at IS NULL ORDER BY name ASC';
    params = [tenantId];
  } else {
    query = 'SELECT * FROM templates WHERE tenant_id = ? AND collection_id = ? AND deleted_at IS NULL ORDER BY name ASC';
    params = [tenantId, collectionId];
  }
  const rows = await database.getAllAsync<TemplateRow>(query, params);
  return rows.map(mapTemplateRow);
};

export const getTemplate = async (id: string): Promise<Template | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<TemplateRow>(
    'SELECT * FROM templates WHERE id = ? AND deleted_at IS NULL',
    [id]
  );
  return row ? mapTemplateRow(row) : null;
};

export const saveTemplate = async (t: Template): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO templates (
      id, tenant_id, name, subtitle, icon, doc_type, source, collection_id,
      base_template_id, industry_pack_id, theme_json, sections_json,
      numbering_key, thumbnail_uri, created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      subtitle = excluded.subtitle,
      icon = excluded.icon,
      doc_type = excluded.doc_type,
      source = excluded.source,
      collection_id = excluded.collection_id,
      base_template_id = excluded.base_template_id,
      industry_pack_id = excluded.industry_pack_id,
      theme_json = excluded.theme_json,
      sections_json = excluded.sections_json,
      numbering_key = excluded.numbering_key,
      thumbnail_uri = excluded.thumbnail_uri,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    [
      t.id,
      t.tenantId,
      t.name,
      t.subtitle,
      t.icon,
      t.docType,
      t.source,
      t.collectionId ?? null,
      t.baseTemplateId ?? null,
      t.industryPackId ?? null,
      JSON.stringify(t.theme),
      JSON.stringify(t.sections),
      t.numberingKey ?? null,
      t.thumbnailUri ?? null,
      t.createdAt,
      t.updatedAt,
      t.deletedAt,
    ]
  );
};

// ── Template Collections ───────────────────────

export const getTemplateCollections = async (
  tenantId: string
): Promise<TemplateCollection[]> => {
  const database = await getDb();
  const rows = await database.getAllAsync<TemplateCollectionRow>(
    `SELECT * FROM template_collections
     WHERE tenant_id = ? AND deleted_at IS NULL
     ORDER BY position ASC, name ASC`,
    [tenantId]
  );
  return rows.map(mapCollectionRow);
};

export const getTemplateCollection = async (id: string): Promise<TemplateCollection | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<TemplateCollectionRow>(
    'SELECT * FROM template_collections WHERE id = ? AND deleted_at IS NULL',
    [id]
  );
  return row ? mapCollectionRow(row) : null;
};

export const saveTemplateCollection = async (c: TemplateCollection): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO template_collections (
      id, tenant_id, name, description, icon, color, source, position,
      created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      icon = excluded.icon,
      color = excluded.color,
      source = excluded.source,
      position = excluded.position,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    [
      c.id, c.tenantId, c.name, c.description, c.icon, c.color,
      c.source, c.position, c.createdAt, c.updatedAt, c.deletedAt,
    ]
  );
};

export const deleteTemplateCollection = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE template_collections SET deleted_at = ?, updated_at = ? WHERE id = ?',
    [now, now, id]
  );
  // Move templates in this collection to uncategorized
  await database.runAsync(
    'UPDATE templates SET collection_id = NULL, updated_at = ? WHERE collection_id = ?',
    [now, id]
  );
};

export const getTemplateCollectionCount = async (
  tenantId: string,
  collectionId: string
): Promise<number> => {
  const database = await getDb();
  const result = await database.getFirstAsync<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM templates WHERE tenant_id = ? AND collection_id = ? AND deleted_at IS NULL',
    [tenantId, collectionId]
  );
  return result?.cnt ?? 0;
};

export const deleteTemplate = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE templates SET deleted_at = ?, updated_at = ? WHERE id = ?',
    [now, now, id]
  );
};

// ── Documents ─────────────────────────────────

export const getDocuments = async (
  tenantId: string,
  folderId?: string | null
): Promise<AppDocument[]> => {
  const database = await getDb();
  const rows = folderId === undefined
    ? await database.getAllAsync<DocumentRow>(
        `SELECT * FROM documents
         WHERE tenant_id = ? AND deleted_at IS NULL
         ORDER BY updated_at DESC`,
        [tenantId]
      )
    : folderId === null
      ? await database.getAllAsync<DocumentRow>(
          `SELECT * FROM documents
           WHERE tenant_id = ? AND folder_id IS NULL AND deleted_at IS NULL
           ORDER BY updated_at DESC`,
          [tenantId]
        )
      : await database.getAllAsync<DocumentRow>(
          `SELECT * FROM documents
           WHERE tenant_id = ? AND folder_id = ? AND deleted_at IS NULL
           ORDER BY updated_at DESC`,
          [tenantId, folderId]
        );
  return rows.map(mapDocumentRow);
};

export const getDocument = async (
  id: string
): Promise<AppDocument | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<DocumentRow>(
    'SELECT * FROM documents WHERE id = ? AND deleted_at IS NULL',
    [id]
  );
  return row ? mapDocumentRow(row) : null;
};

export const saveDocument = async (d: AppDocument): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO documents (
      id, tenant_id, folder_id, template_id, template_name, doc_type,
      doc_number, client_name, status, theme_json, sections_json,
      total_amount, created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      folder_id = excluded.folder_id,
      template_id = excluded.template_id,
      template_name = excluded.template_name,
      doc_type = excluded.doc_type,
      doc_number = excluded.doc_number,
      client_name = excluded.client_name,
      status = excluded.status,
      theme_json = excluded.theme_json,
      sections_json = excluded.sections_json,
      total_amount = excluded.total_amount,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    [
      d.id,
      d.tenantId,
      d.folderId,
      d.templateId,
      d.templateName,
      d.docType,
      d.docNumber,
      d.clientName,
      d.status,
      JSON.stringify(d.theme),
      JSON.stringify(d.sections),
      d.totalAmount,
      d.createdAt,
      d.updatedAt,
      d.deletedAt,
    ]
  );
};

export const deleteDocument = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE documents SET deleted_at = ?, updated_at = ? WHERE id = ?',
    [now, now, id]
  );
};

export const getRecentDocuments = async (
  tenantId: string,
  limit: number = 10
): Promise<AppDocument[]> => {
  const database = await getDb();
  const rows = await database.getAllAsync<DocumentRow>(
    `SELECT * FROM documents
     WHERE tenant_id = ? AND deleted_at IS NULL
     ORDER BY updated_at DESC
     LIMIT ?`,
    [tenantId, limit]
  );
  return rows.map(mapDocumentRow);
};

export const getDocumentStats = async (
  tenantId: string
): Promise<{
  total: number;
  drafts: number;
  shared: number;
  invoicedAmount: number;
}> => {
  const database = await getDb();

  const totalRow = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM documents
     WHERE tenant_id = ? AND deleted_at IS NULL`,
    [tenantId]
  );

  const draftsRow = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM documents
     WHERE tenant_id = ? AND status = 'draft' AND deleted_at IS NULL`,
    [tenantId]
  );

  const sharedRow = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM documents
     WHERE tenant_id = ? AND status = 'shared' AND deleted_at IS NULL`,
    [tenantId]
  );

  const amountRow = await database.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(total_amount) as total FROM documents
     WHERE tenant_id = ? AND doc_type = 'invoice' AND deleted_at IS NULL`,
    [tenantId]
  );

  return {
    total: totalRow?.count ?? 0,
    drafts: draftsRow?.count ?? 0,
    shared: sharedRow?.count ?? 0,
    invoicedAmount: amountRow?.total ?? 0,
  };
};

// ── Exported Files ────────────────────────────

export const saveExportedFile = async (f: ExportedFile): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO exported_files (
      id, tenant_id, document_id, file_name, file_path, exported_at
    ) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      file_name = excluded.file_name,
      file_path = excluded.file_path,
      exported_at = excluded.exported_at`,
    [f.id, f.tenantId, f.documentId, f.fileName, f.filePath, f.exportedAt]
  );
};

export const getExportedFiles = async (
  documentId: string
): Promise<ExportedFile[]> => {
  const database = await getDb();
  const rows = await database.getAllAsync<ExportedFileRow>(
    `SELECT * FROM exported_files
     WHERE document_id = ?
     ORDER BY exported_at DESC`,
    [documentId]
  );
  return rows.map(mapExportedFileRow);
};

export const deleteExportedFile = async (id: string): Promise<void> => {
  const database = await getDb();
  await database.runAsync('DELETE FROM exported_files WHERE id = ?', [id]);
};

// ── Number Sequences ──────────────────────────

export const getNumberSequence = async (
  tenantId: string,
  docType: string
): Promise<NumberSequence | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<NumberSequenceRow>(
    'SELECT * FROM number_sequences WHERE tenant_id = ? AND doc_type = ?',
    [tenantId, docType]
  );
  return row ? mapNumberSequenceRow(row) : null;
};

export const saveNumberSequence = async (
  s: NumberSequence
): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO number_sequences (
      id, tenant_id, doc_type, prefix, include_year, next_number, padding
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(tenant_id, doc_type) DO UPDATE SET
      prefix = excluded.prefix,
      include_year = excluded.include_year,
      next_number = excluded.next_number,
      padding = excluded.padding`,
    [
      s.id,
      s.tenantId,
      s.docType,
      s.prefix,
      s.includeYear ? 1 : 0,
      s.nextNumber,
      s.padding,
    ]
  );
};

export const getNextNumber = async (
  tenantId: string,
  docType: string
): Promise<string> => {
  const database = await getDb();
  const row = await database.getFirstAsync<NumberSequenceRow>(
    'SELECT * FROM number_sequences WHERE tenant_id = ? AND doc_type = ?',
    [tenantId, docType]
  );

  if (!row) {
    return '001';
  }

  const num = row.next_number;
  const padded = String(num).padStart(row.padding, '0');
  const year = row.include_year
    ? new Date().getFullYear().toString().slice(-2)
    : '';
  const formatted = `${row.prefix}${year ? year + '-' : ''}${padded}`;

  // Auto-increment
  await database.runAsync(
    'UPDATE number_sequences SET next_number = next_number + 1 WHERE tenant_id = ? AND doc_type = ?',
    [tenantId, docType]
  );

  return formatted;
};

// ── Term Sets ─────────────────────────────────

export const getTermSets = async (
  tenantId: string
): Promise<TermSet[]> => {
  const database = await getDb();
  const rows = await database.getAllAsync<TermSetRow>(
    `SELECT * FROM term_sets
     WHERE tenant_id = ? AND deleted_at IS NULL
     ORDER BY name ASC`,
    [tenantId]
  );
  return rows.map(mapTermSetRow);
};

export const saveTermSet = async (t: TermSet): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO term_sets (
      id, tenant_id, name, terms_json, created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      terms_json = excluded.terms_json,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    [
      t.id,
      t.tenantId,
      t.name,
      JSON.stringify(t.terms),
      t.createdAt,
      t.updatedAt,
      t.deletedAt,
    ]
  );
};

export const deleteTermSet = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE term_sets SET deleted_at = ?, updated_at = ? WHERE id = ?',
    [now, now, id]
  );
};

// ── Notifications ─────────────────────────────

export const getNotifications = async (
  tenantId: string
): Promise<AppNotification[]> => {
  const database = await getDb();
  const rows = await database.getAllAsync<NotificationRow>(
    `SELECT * FROM notifications
     WHERE tenant_id = ?
     ORDER BY created_at DESC`,
    [tenantId]
  );
  return rows.map(mapNotificationRow);
};

export const saveNotification = async (
  n: AppNotification
): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO notifications (
      id, tenant_id, type, payload_json, read_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      type = excluded.type,
      payload_json = excluded.payload_json,
      read_at = excluded.read_at`,
    [
      n.id,
      n.tenantId,
      n.type,
      JSON.stringify(n.payload),
      n.readAt,
      n.createdAt,
    ]
  );
};

export const markNotificationRead = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE notifications SET read_at = ? WHERE id = ?',
    [now, id]
  );
};

// ── Document Count (per folder) ──────────────

export const getDocumentCountForFolder = async (
  tenantId: string,
  folderId: string
): Promise<number> => {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM documents
     WHERE tenant_id = ? AND folder_id = ? AND deleted_at IS NULL`,
    [tenantId, folderId]
  );
  return row?.count ?? 0;
};

// ── Move / Copy / Rename Helpers ─────────────

export const moveFolderTo = async (id: string, newParentId: string | null): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  if (newParentId === null) {
    await database.runAsync(
      'UPDATE folders SET parent_id = NULL, updated_at = ? WHERE id = ?',
      [now, id]
    );
  } else {
    await database.runAsync(
      'UPDATE folders SET parent_id = ?, updated_at = ? WHERE id = ?',
      [newParentId, now, id]
    );
  }
};

export const moveDocumentTo = async (id: string, newFolderId: string | null): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  if (newFolderId === null) {
    await database.runAsync(
      'UPDATE documents SET folder_id = NULL, updated_at = ? WHERE id = ?',
      [now, id]
    );
  } else {
    await database.runAsync(
      'UPDATE documents SET folder_id = ?, updated_at = ? WHERE id = ?',
      [newFolderId, now, id]
    );
  }
};

export const duplicateDocumentToFolder = async (
  sourceId: string,
  targetFolderId: string | null
): Promise<string | null> => {
  const doc = await getDocument(sourceId);
  if (!doc) return null;
  const now = new Date().toISOString();
  const newId = generateId();
  const copy: AppDocument = {
    ...doc,
    id: newId,
    folderId: targetFolderId,
    templateName: `${doc.templateName} (copy)`,
    docNumber: null,
    status: 'draft' as const,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  await saveDocument(copy);
  return newId;
};

export const duplicateFolderToParent = async (
  sourceId: string,
  targetParentId: string | null,
  tenantId: string
): Promise<string | null> => {
  const source = await getFolder(sourceId);
  if (!source) return null;
  const now = new Date().toISOString();
  const id = generateId();
  const f: Folder = {
    id,
    tenantId,
    parentId: targetParentId,
    name: `${source.name} (copy)`,
    color: source.color,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  await saveFolder(f);
  return id;
};

export const renameDocument = async (id: string, newName: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE documents SET template_name = ?, updated_at = ? WHERE id = ?',
    [newName, now, id]
  );
};

export const getFolderItemCounts = async (
  tenantId: string,
  folderId: string
): Promise<{ folderCount: number; documentCount: number }> => {
  const database = await getDb();
  const fc = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM folders WHERE tenant_id = ? AND parent_id = ? AND deleted_at IS NULL',
    [tenantId, folderId]
  );
  const dc = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM documents WHERE tenant_id = ? AND folder_id = ? AND deleted_at IS NULL',
    [tenantId, folderId]
  );
  return {
    folderCount: fc?.count ?? 0,
    documentCount: dc?.count ?? 0,
  };
};

// ── Component Types ──────────────────────────

interface ComponentTypeRow {
  id: string;
  label: string;
  description: string;
  icon: string;
  category: string;
  field_schema_json: string;
  default_preset_id: string;
  sort_order: number;
  is_system: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

const mapComponentTypeRow = (row: ComponentTypeRow): ComponentType => ({
  id: row.id,
  label: row.label,
  description: row.description,
  icon: row.icon,
  category: row.category as ComponentCategory,
  fieldSchemaJson: JSON.parse(row.field_schema_json),
  defaultPresetId: row.default_preset_id,
  sortOrder: row.sort_order,
  isSystem: row.is_system === 1,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const getComponentTypes = async (
  category?: ComponentCategory
): Promise<ComponentType[]> => {
  const database = await getDb();
  if (category) {
    const rows = await database.getAllAsync<ComponentTypeRow>(
      `SELECT * FROM component_types
       WHERE category = ? AND deleted_at IS NULL
       ORDER BY sort_order ASC, label ASC`,
      [category]
    );
    return rows.map(mapComponentTypeRow);
  }
  const rows = await database.getAllAsync<ComponentTypeRow>(
    `SELECT * FROM component_types
     WHERE deleted_at IS NULL
     ORDER BY sort_order ASC, label ASC`
  );
  return rows.map(mapComponentTypeRow);
};

export const getComponentType = async (id: string): Promise<ComponentType | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<ComponentTypeRow>(
    'SELECT * FROM component_types WHERE id = ? AND deleted_at IS NULL',
    [id]
  );
  return row ? mapComponentTypeRow(row) : null;
};

export const saveComponentType = async (ct: ComponentType): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO component_types (
      id, label, description, icon, category, field_schema_json,
      default_preset_id, sort_order, is_system, created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      label = excluded.label,
      description = excluded.description,
      icon = excluded.icon,
      category = excluded.category,
      field_schema_json = excluded.field_schema_json,
      default_preset_id = excluded.default_preset_id,
      sort_order = excluded.sort_order,
      is_system = excluded.is_system,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    [
      ct.id,
      ct.label,
      ct.description,
      ct.icon,
      ct.category,
      JSON.stringify(ct.fieldSchemaJson),
      ct.defaultPresetId,
      ct.sortOrder,
      ct.isSystem ? 1 : 0,
      ct.createdAt,
      ct.updatedAt,
      ct.deletedAt,
    ]
  );
};

export const deleteComponentType = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE component_types SET deleted_at = ?, updated_at = ? WHERE id = ?',
    [now, now, id]
  );
};

// ── Component Presets ────────────────────────

interface ComponentPresetRow {
  id: string;
  component_type_id: string;
  tenant_id: string | null;
  name: string;
  description: string;
  layout: string;
  style_json: string;
  options_json: string;
  thumbnail_uri: string | null;
  is_default: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

const mapComponentPresetRow = (row: ComponentPresetRow): ComponentPreset => ({
  id: row.id,
  componentTypeId: row.component_type_id,
  tenantId: row.tenant_id,
  name: row.name,
  description: row.description,
  layout: row.layout,
  styleJson: JSON.parse(row.style_json),
  optionsJson: JSON.parse(row.options_json),
  thumbnailUri: row.thumbnail_uri,
  isDefault: row.is_default === 1,
  sortOrder: row.sort_order,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const getComponentPresets = async (
  componentTypeId: string,
  tenantId?: string | null
): Promise<ComponentPreset[]> => {
  const database = await getDb();
  if (tenantId) {
    const rows = await database.getAllAsync<ComponentPresetRow>(
      `SELECT * FROM component_presets
       WHERE component_type_id = ?
         AND (tenant_id IS NULL OR tenant_id = ?)
         AND deleted_at IS NULL
       ORDER BY tenant_id NULLS FIRST, sort_order ASC, name ASC`,
      [componentTypeId, tenantId]
    );
    return rows.map(mapComponentPresetRow);
  }
  const rows = await database.getAllAsync<ComponentPresetRow>(
    `SELECT * FROM component_presets
     WHERE component_type_id = ? AND tenant_id IS NULL AND deleted_at IS NULL
     ORDER BY sort_order ASC, name ASC`,
    [componentTypeId]
  );
  return rows.map(mapComponentPresetRow);
};

export const getComponentPreset = async (id: string): Promise<ComponentPreset | null> => {
  const database = await getDb();
  const row = await database.getFirstAsync<ComponentPresetRow>(
    'SELECT * FROM component_presets WHERE id = ? AND deleted_at IS NULL',
    [id]
  );
  return row ? mapComponentPresetRow(row) : null;
};

export const saveComponentPreset = async (p: ComponentPreset): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO component_presets (
      id, component_type_id, tenant_id, name, description, layout,
      style_json, options_json, thumbnail_uri, is_default, sort_order,
      created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      component_type_id = excluded.component_type_id,
      tenant_id = excluded.tenant_id,
      name = excluded.name,
      description = excluded.description,
      layout = excluded.layout,
      style_json = excluded.style_json,
      options_json = excluded.options_json,
      thumbnail_uri = excluded.thumbnail_uri,
      is_default = excluded.is_default,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    [
      p.id,
      p.componentTypeId,
      p.tenantId,
      p.name,
      p.description,
      p.layout,
      JSON.stringify(p.styleJson),
      JSON.stringify(p.optionsJson),
      p.thumbnailUri,
      p.isDefault ? 1 : 0,
      p.sortOrder,
      p.createdAt,
      p.updatedAt,
      p.deletedAt,
    ]
  );
};

/** Returns the subset of the given IDs that already exist in component_presets. Single query — safe to call with large lists. */
export const getExistingPresetIds = async (ids: string[]): Promise<Set<string>> => {
  if (ids.length === 0) return new Set();
  const database = await getDb();
  const placeholders = ids.map(() => '?').join(',');
  const rows = await database.getAllAsync<{ id: string }>(
    `SELECT id FROM component_presets WHERE id IN (${placeholders}) AND deleted_at IS NULL`,
    ids
  );
  return new Set(rows.map((r) => r.id));
};

export const deleteComponentPreset = async (id: string): Promise<void> => {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE component_presets SET deleted_at = ?, updated_at = ? WHERE id = ?',
    [now, now, id]
  );
};

export const getPresetCountForType = async (
  componentTypeId: string,
  tenantId?: string | null
): Promise<number> => {
  const database = await getDb();
  if (tenantId) {
    const result = await database.getFirstAsync<{ cnt: number }>(
      `SELECT COUNT(*) as cnt FROM component_presets
       WHERE component_type_id = ?
         AND (tenant_id IS NULL OR tenant_id = ?)
         AND deleted_at IS NULL`,
      [componentTypeId, tenantId]
    );
    return result?.cnt ?? 0;
  }
  const result = await database.getFirstAsync<{ cnt: number }>(
    `SELECT COUNT(*) as cnt FROM component_presets
     WHERE component_type_id = ? AND tenant_id IS NULL AND deleted_at IS NULL`,
    [componentTypeId]
  );
  return result?.cnt ?? 0;
};

// ── Dirty Queue (sync prep) ──────────────────

export const enqueueDirty = async (
  tableName: string,
  rowId: string,
  data: string,
  deletedAt?: string | null
): Promise<void> => {
  const database = await getDb();
  const id = generateId();
  const now = new Date().toISOString();
  await database.runAsync(
    `INSERT INTO dirty_queue (id, table_name, row_id, data, deleted_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, tableName, rowId, data, deletedAt ?? null, now]
  );
};

interface DirtyQueueRow {
  id: string;
  table_name: string;
  row_id: string;
  data: string;
  deleted_at: string | null;
  created_at: string;
}

export interface DirtyQueueEntry {
  id: string;
  tableName: string;
  rowId: string;
  data: string;
  deletedAt: string | null;
  createdAt: string;
}

export const getDirtyQueue = async (): Promise<DirtyQueueEntry[]> => {
  const database = await getDb();
  const rows = await database.getAllAsync<DirtyQueueRow>(
    'SELECT * FROM dirty_queue ORDER BY created_at ASC'
  );
  return rows.map((r) => ({
    id: r.id,
    tableName: r.table_name,
    rowId: r.row_id,
    data: r.data,
    deletedAt: r.deleted_at,
    createdAt: r.created_at,
  }));
};

export const clearDirtyQueue = async (ids: string[]): Promise<void> => {
  if (ids.length === 0) return;
  const database = await getDb();
  const placeholders = ids.map(() => '?').join(',');
  await database.runAsync(
    `DELETE FROM dirty_queue WHERE id IN (${placeholders})`,
    ids
  );
};

// ── Link Local to Cloud ──────────────────────
// Re-tags all tenant_id='default' rows to the real tenant UUID
// and enqueues everything to the dirty queue for sync.

const TENANT_SCOPED_TABLES = [
  'folders',
  'templates',
  'documents',
  'number_sequences',
  'term_sets',
  'exported_files',
  'notifications',
  'custom_theme_presets',
  'images',
];

// ── Custom Theme Presets ─────────────────────

interface CustomThemePresetRow {
  id: string;
  tenant_id: string;
  name: string;
  tokens_json: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export const getCustomThemePresets = async (
  tenantId: string,
): Promise<import('../types').CustomThemePreset[]> => {
  const database = await getDb();
  const rows = await database.getAllAsync<CustomThemePresetRow>(
    'SELECT * FROM custom_theme_presets WHERE tenant_id = ? AND deleted_at IS NULL ORDER BY sort_order',
    [tenantId],
  );
  return rows.map((r) => ({
    id: r.id,
    tenantId: r.tenant_id,
    name: r.name,
    tokensJson: JSON.parse(r.tokens_json),
    sortOrder: r.sort_order,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
  }));
};

export const saveCustomThemePreset = async (
  preset: import('../types').CustomThemePreset,
): Promise<void> => {
  const database = await getDb();
  const tokensStr = JSON.stringify(preset.tokensJson);
  await database.runAsync(
    `INSERT OR REPLACE INTO custom_theme_presets
     (id, tenant_id, name, tokens_json, sort_order, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      preset.id,
      preset.tenantId,
      preset.name,
      tokensStr,
      preset.sortOrder,
      preset.createdAt,
      preset.updatedAt,
      preset.deletedAt ?? null,
    ],
  );
};

export const deleteCustomThemePreset = async (id: string): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    'UPDATE custom_theme_presets SET deleted_at = ? WHERE id = ?',
    [new Date().toISOString(), id],
  );
};

export const linkLocalToCloud = async (realTenantId: string): Promise<void> => {
  const database = await getDb();

  await database.runAsync(
    `UPDATE tenants SET id = ? WHERE id = 'default'`,
    [realTenantId]
  );

  for (const table of TENANT_SCOPED_TABLES) {
    await database.runAsync(
      `UPDATE ${table} SET tenant_id = ? WHERE tenant_id = 'default'`,
      [realTenantId]
    );
  }
};
