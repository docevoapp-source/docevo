-- =============================================
-- 07 — Documents (filled template instances)
-- =============================================
-- A document is a SELF-CONTAINED snapshot. It stores
-- its own sections_json + theme_json copied from the
-- template at creation time. Deleting or editing a
-- template never corrupts existing documents.
--
-- Lifecycle: draft → final → shared → approved/signed (Phase 3)
--
-- This is the most important table in the system.
-- Most queries, most writes, most sync traffic.

CREATE TABLE public.documents (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Organization ───────────────────
  folder_id         UUID REFERENCES public.folders(id) ON DELETE SET NULL,  -- NULL = root level
  template_id       UUID REFERENCES public.templates(id) ON DELETE SET NULL, -- which template was used
  template_name     TEXT NOT NULL,                          -- snapshot: "Quotation" (survives template deletion)

  -- ── Document Identity ──────────────
  doc_type          TEXT NOT NULL
                    CHECK (doc_type IN (
                      'quotation', 'agreement', 'invoice', 'receipt',
                      'checklist', 'challan', 'feedback', 'custom'
                    )),
  doc_number        TEXT,                                   -- "INV-2026-007" or "DRAFT-xxx" (provisional offline)
  client_name       TEXT,                                   -- denormalized for list display + search

  -- ── Client link ────────────────────
  client_id         UUID REFERENCES public.clients(id) ON DELETE SET NULL,  -- optional link to clients table

  -- ── Status ─────────────────────────
  status            TEXT NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'final', 'shared', 'approved', 'signed')),

  -- ── Content (self-contained) ───────
  --   sections_json: full TemplateSection[] with filled values
  --   Conflict rule on sync: NEVER auto-merge. On conflict → create "(conflict copy)".
  sections_json     JSONB NOT NULL DEFAULT '[]'::jsonb,

  --   theme_json: ThemeConfig snapshot from template at creation time
  theme_json        JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- ── Financials ─────────────────────
  total_amount      NUMERIC,                                -- grand total (denormalized for dashboard KPIs)
  currency          TEXT DEFAULT 'INR',                     -- ISO 4217

  -- ── Authorship ─────────────────────
  created_by        UUID REFERENCES public.users(id),       -- which team member created this
  last_edited_by    UUID REFERENCES public.users(id),       -- last person to edit

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY documents_own_tenant ON public.documents
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
