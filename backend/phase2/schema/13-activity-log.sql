-- =============================================
-- 13 — Activity Log (audit trail)
-- =============================================
-- Records significant actions for the document
-- timeline in DocumentInfo screen and future
-- audit requirements.
--
-- Not every edit — just status changes, exports,
-- shares, deletes, team actions.

CREATE TABLE public.activity_log (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── What happened ──────────────────
  action            TEXT NOT NULL,                          -- 'document.created', 'document.exported', etc.
  entity_type       TEXT NOT NULL,                          -- 'document', 'template', 'folder', 'share_link'
  entity_id         UUID NOT NULL,                          -- ID of the affected row

  -- ── Who did it ─────────────────────
  user_id           UUID REFERENCES public.users(id),       -- NULL for system-generated events

  -- ── Details ────────────────────────
  metadata_json     JSONB DEFAULT '{}'::jsonb,              -- action-specific data
                    -- e.g. { "old_status": "draft", "new_status": "final" }
                    -- e.g. { "file_name": "QT-2026-001.pdf" }
                    -- e.g. { "shared_via": "whatsapp" }

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY activity_log_own_tenant ON public.activity_log
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
