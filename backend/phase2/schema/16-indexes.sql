-- =============================================
-- 16 — Indexes (performance)
-- =============================================
-- Organized by table. Covers:
-- - Tenant scoping (every query filters by tenant_id)
-- - Common filters (status, doc_type, parent_id)
-- - Search (trigram on name/client_name fields)
-- - Sync (updated_at for cursor-based pull)
-- - Unique constraints already create indexes

-- ── Folders ──────────────────────────
CREATE INDEX idx_folders_tenant         ON public.folders (tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_folders_parent         ON public.folders (tenant_id, parent_id) WHERE deleted_at IS NULL;

-- ── Templates ────────────────────────
CREATE INDEX idx_templates_tenant       ON public.templates (tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_templates_doc_type     ON public.templates (tenant_id, doc_type) WHERE deleted_at IS NULL;
CREATE INDEX idx_templates_source       ON public.templates (tenant_id, source) WHERE deleted_at IS NULL;

-- ── Documents ────────────────────────
CREATE INDEX idx_documents_tenant       ON public.documents (tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_folder       ON public.documents (tenant_id, folder_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_status       ON public.documents (tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_doc_type     ON public.documents (tenant_id, doc_type) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_client       ON public.documents (tenant_id, client_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_created      ON public.documents (tenant_id, created_at DESC) WHERE deleted_at IS NULL;

-- ── Sync cursors (updated_at for pull queries) ──
CREATE INDEX idx_documents_updated      ON public.documents (tenant_id, updated_at);
CREATE INDEX idx_templates_updated      ON public.templates (tenant_id, updated_at);
CREATE INDEX idx_folders_updated        ON public.folders (tenant_id, updated_at);
CREATE INDEX idx_clients_updated        ON public.clients (tenant_id, updated_at);
CREATE INDEX idx_term_sets_updated      ON public.term_sets (tenant_id, updated_at);
CREATE INDEX idx_notifications_updated  ON public.notifications (tenant_id, updated_at);

-- ── Clients ──────────────────────────
CREATE INDEX idx_clients_tenant         ON public.clients (tenant_id) WHERE deleted_at IS NULL;

-- ── Search (trigram) ─────────────────
-- Enables LIKE '%query%' and similarity() queries
CREATE INDEX idx_documents_client_name_trgm ON public.documents USING gin (client_name gin_trgm_ops);
CREATE INDEX idx_clients_name_trgm          ON public.clients USING gin (name gin_trgm_ops);
CREATE INDEX idx_templates_name_trgm        ON public.templates USING gin (name gin_trgm_ops);
CREATE INDEX idx_folders_name_trgm          ON public.folders USING gin (name gin_trgm_ops);

-- ── Exported Files ───────────────────
CREATE INDEX idx_exported_files_document ON public.exported_files (document_id);

-- ── Notifications ────────────────────
CREATE INDEX idx_notifications_tenant    ON public.notifications (tenant_id, created_at DESC);
CREATE INDEX idx_notifications_unread    ON public.notifications (tenant_id, read_at) WHERE read_at IS NULL;

-- ── Share Links ──────────────────────
CREATE INDEX idx_share_links_token       ON public.share_links (token) WHERE is_active = true;
CREATE INDEX idx_share_links_document    ON public.share_links (document_id);

-- ── Activity Log ─────────────────────
CREATE INDEX idx_activity_log_entity     ON public.activity_log (entity_type, entity_id, created_at DESC);
CREATE INDEX idx_activity_log_tenant     ON public.activity_log (tenant_id, created_at DESC);

-- ── Tenant Members ───────────────────
CREATE INDEX idx_tenant_members_tenant   ON public.tenant_members (tenant_id);
CREATE INDEX idx_tenant_members_user     ON public.tenant_members (user_id);
