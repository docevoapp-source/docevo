# 06 — Data Model, Multi-Tenancy & Sync

---

## 1. Principles

1. **Local-first** — SQLite on device is the source of truth in Phase 1 and the offline
   cache forever after. The app never blocks on network.
2. **Sync-ready from day 1** — every row: UUID `id`, `tenant_id`, `created_at`,
   `updated_at`, `deleted_at` (soft delete). Phase 2 sync is then additive.
3. **Documents are self-contained** — a document stores its own sections + theme
   snapshot. Deleting/changing a template never corrupts existing documents.
4. **Packs are data** — default templates ship as JSON bundles, versioned, eventually
   served from the backend.

---

## 2. Entity Relationship Overview

```
Tenant (business) 1───* User (owner, members Ph.2)
Tenant 1───* Folder (self-referencing parent_id)
Tenant 1───* Template (source: default-fork | custom | blank)
Tenant 1───* Document *───1 Folder
Document 1───* ExportedFile
Tenant 1───* NumberSequence (per docType)
Tenant 1───* TermSet (T&C bank)
Tenant 1───* Notification
Tenant 1───* Client (Ph.2 — autocomplete contacts)
IndustryPack 1───* TemplateDefinition (global, read-only)
```

---

## 3. SQLite Schema (Phase 1 — extends current POC db)

```sql
-- POC tables evolve: documents, custom_templates → templates, exported_files stay.

CREATE TABLE tenants (              -- 1 row in Phase 1 (local profile)
  id TEXT PRIMARY KEY, name TEXT NOT NULL, industry_pack_id TEXT NOT NULL,
  owner_name TEXT, email TEXT, phone TEXT, city TEXT, address TEXT,
  gst_no TEXT, pan_no TEXT, logo_uri TEXT, brand_color TEXT,
  default_theme_json TEXT, plan TEXT DEFAULT 'trial', trial_ends_at TEXT,
  created_at TEXT, updated_at TEXT
);

CREATE TABLE folders (
  id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, parent_id TEXT,
  name TEXT NOT NULL, color TEXT,
  created_at TEXT, updated_at TEXT, deleted_at TEXT
);

CREATE TABLE templates (
  id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL,
  name TEXT NOT NULL, subtitle TEXT, icon TEXT,
  doc_type TEXT NOT NULL,                  -- quotation|invoice|...|custom
  source TEXT NOT NULL,                    -- default-fork|custom|blank
  base_template_id TEXT, industry_pack_id TEXT,
  theme_json TEXT NOT NULL, sections_json TEXT NOT NULL,
  numbering_key TEXT, thumbnail_uri TEXT,
  created_at TEXT, updated_at TEXT, deleted_at TEXT
);

CREATE TABLE documents (
  id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, folder_id TEXT,
  template_id TEXT, template_name TEXT NOT NULL,
  doc_type TEXT NOT NULL, doc_number TEXT,
  client_name TEXT, status TEXT DEFAULT 'draft',   -- draft|final|shared|signed
  theme_json TEXT NOT NULL,                        -- snapshot at creation
  sections_json TEXT NOT NULL,
  total_amount REAL,                               -- denormalized for dashboard KPIs
  created_at TEXT, updated_at TEXT, deleted_at TEXT
);

CREATE TABLE exported_files (
  id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, document_id TEXT NOT NULL,
  file_name TEXT, file_path TEXT, exported_at TEXT
);

CREATE TABLE number_sequences (
  id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL,
  doc_type TEXT NOT NULL, prefix TEXT, include_year INTEGER DEFAULT 1,
  next_number INTEGER DEFAULT 1, padding INTEGER DEFAULT 3,
  UNIQUE(tenant_id, doc_type)
);

CREATE TABLE term_sets (
  id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL,
  name TEXT NOT NULL, terms_json TEXT NOT NULL,
  created_at TEXT, updated_at TEXT, deleted_at TEXT
);

CREATE TABLE notifications (
  id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL,
  type TEXT NOT NULL, payload_json TEXT, read_at TEXT, created_at TEXT
);

CREATE INDEX idx_documents_folder ON documents(tenant_id, folder_id, deleted_at);
CREATE INDEX idx_documents_status ON documents(tenant_id, status);
CREATE INDEX idx_folders_parent  ON folders(tenant_id, parent_id);
```

Migration from POC: `custom_templates` rows → `templates(source='custom')`; existing
`documents` get `tenant_id`, `folder_id=NULL` (root), `status='draft'`, theme snapshot
of Royal Maroon.

---

## 4. Phase 2 — Cloud Backend

**Recommendation: Supabase.** Rationale:
- **Auth:** email-OTP sign-in is built-in (exactly the S-03 flow), plus password +
  session management — zero custom auth code.
- **Postgres + Row-Level Security:** the canonical multi-tenant isolation pattern —
  `tenant_id` column + RLS policy `tenant_id = auth.jwt()->>'tenant_id'` on every table.
  No query can ever leak across tenants, even with app bugs.
- **Storage:** logos, signature images, exported PDFs (bucket per purpose, tenant-scoped
  paths + storage RLS).
- **Edge functions:** numbering race-conditions (server-side sequence claim), share-link
  rendering (Phase 3), webhook for Razorpay.
- Self-hostable later if costs/control demand it (it's just Postgres).

Cloud schema = SQLite schema 1:1 (Postgres types) + `users`, `tenant_members(role)`,
`industry_packs`, `template_definitions` (global pack content), `share_links` (Ph.3).

### Sync strategy (pragmatic, not CRDT)
- Pull: `updated_at > last_sync_cursor` per table; push: dirty-row queue.
- Conflict rule: **last-write-wins per row** with one exception — `documents.sections_json`
  conflicts keep both (duplicate doc suffixed "(conflict copy)"). Single-owner Phase 2
  usage makes real conflicts rare; don't over-engineer.
- Number sequences claim numbers **server-side** once online (offline docs get
  provisional `DRAFT-xxx` numbers, finalized on sync).

---

## 5. Industry Pack Format

```jsonc
// packs/photography.v1.json
{
  "id": "photography", "version": 1,
  "name": "Photography & Videography", "icon": "camera-outline",
  "docTypes": ["quotation","agreement","invoice","receipt","shot_list","challan","feedback"],
  "labels": { "event_date": "Wedding Date", "client": "Client" },
  "templates": [ /* TemplateDefinition[]: sections + default theme, pure data */ ],
  "termSets":  [ /* starter T&C banks */ ]
}
```
Bundled in-app for Phase 1; fetched + cached with version check in Phase 2 (new packs
and template improvements without app releases).

---

## 6. Renderer Contract (the one generic generator)

```
render(document | template, themeTokens, sampleData?) → HTML string
  - walks sections[] in order
  - block renderers: info-card, table, terms-list, text-block, signature-row, checklist
  - theme tokens → CSS custom properties (one stylesheet, parameterized)
  - N-page: fixed-position page chrome + natural flow + break-inside rules (solved in POC)
  - same output feeds WebView preview AND expo-print PDF (guaranteed WYSIWYG)
```
