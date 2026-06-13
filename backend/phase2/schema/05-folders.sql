-- =============================================
-- 05 — Folders (document organization)
-- =============================================
-- Self-referencing hierarchy via parent_id.
-- Typical usage: one folder per client/event.
-- UI encourages shallow nesting (≤3 levels).
--
-- Exact 1:1 map of Phase 1 SQLite folders table.

CREATE TABLE public.folders (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Hierarchy ──────────────────────
  parent_id         UUID REFERENCES public.folders(id) ON DELETE CASCADE,  -- NULL = root level

  -- ── Properties ─────────────────────
  name              TEXT NOT NULL,                          -- "Sharma Wedding"
  color             TEXT DEFAULT '#64748B',                 -- tag color for visual grouping
  icon              TEXT DEFAULT 'folder',                  -- icon name (optional)

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER folders_updated_at
  BEFORE UPDATE ON public.folders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

CREATE POLICY folders_own_tenant ON public.folders
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
