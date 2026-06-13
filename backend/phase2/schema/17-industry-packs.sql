-- =============================================
-- 17 — Industry Packs + Template Definitions
-- =============================================
-- Admin-managed catalog. NOT per-tenant.
-- These tables are READ-ONLY for normal users.
-- Only admin (via Supabase dashboard or admin API) can insert/update.
--
-- Flow:
--   1. Admin creates industry_packs (Photography, Catering, etc.)
--   2. Admin creates template_definitions under each pack
--   3. User signs up → picks a pack → app forks the pack's
--      template_definitions into the user's templates table
--
-- ┌─────────────────────┐      ┌──────────────────────────┐
-- │  industry_packs     │ 1──* │  template_definitions    │
-- │  (admin-managed)    │      │  (global, read-only)     │
-- └─────────────────────┘      └──────────────────────────┘
--          │                              │
--          │ user picks at signup         │ forked into
--          ▼                              ▼
-- ┌─────────────────────┐      ┌──────────────────────────┐
-- │  tenants             │      │  templates               │
-- │  .industry_pack_id ──┤      │  (per-tenant, editable)  │
-- └─────────────────────┘      └──────────────────────────┘


-- ── Industry Packs ───────────────────
-- One row per industry category.
-- Shown on the IndustrySelect screen (S-02).

CREATE TABLE public.industry_packs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- ── Identity ───────────────────────
  slug              TEXT UNIQUE NOT NULL,                   -- 'photography', 'catering', 'event-management'
  name              TEXT NOT NULL,                          -- "Photography"
  description       TEXT,                                   -- "Templates for photographers & videographers"
  icon              TEXT NOT NULL DEFAULT 'briefcase-outline', -- Ionicons name shown on card

  -- ── Config ─────────────────────────
  doc_types         JSONB NOT NULL DEFAULT '[]'::jsonb,     -- ["quotation","agreement","invoice","receipt","checklist","challan","feedback"]
  labels_json       JSONB DEFAULT '{}'::jsonb,              -- label overrides: { "event_date": "Wedding Date" }
  sort_order        INT NOT NULL DEFAULT 0,                 -- display order on IndustrySelect screen

  -- ── State ──────────────────────────
  is_active         BOOLEAN NOT NULL DEFAULT true,          -- hide without deleting
  template_count    INT NOT NULL DEFAULT 0,                 -- denormalized count for display ("7 templates")

  -- ── Versioning ─────────────────────
  version           INT NOT NULL DEFAULT 1,                 -- bumped when templates are updated
                                                            -- app checks: local version < server version → re-fork

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- No RLS — industry_packs are public/read-only for all authenticated users.
-- Admin writes via service_role key or Supabase dashboard.
ALTER TABLE public.industry_packs ENABLE ROW LEVEL SECURITY;

CREATE POLICY industry_packs_read_all ON public.industry_packs
  FOR SELECT
  USING (true);  -- everyone can read

-- Only service_role (admin) can insert/update/delete — no policy needed,
-- service_role bypasses RLS by default.


-- ── Template Definitions ─────────────
-- The "master" templates inside each industry pack.
-- These are GLOBAL and READ-ONLY for users.
-- When a user picks a pack, these get forked into
-- their personal templates table as source='default-fork'.

CREATE TABLE public.template_definitions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id           UUID NOT NULL REFERENCES public.industry_packs(id) ON DELETE CASCADE,

  -- ── Identity ───────────────────────
  name              TEXT NOT NULL,                          -- "Quotation"
  subtitle          TEXT DEFAULT '',                        -- "Professional wedding photography quote"
  icon              TEXT DEFAULT 'document-text-outline',

  -- ── Classification ─────────────────
  doc_type          TEXT NOT NULL,                          -- 'quotation', 'invoice', etc.
  sort_order        INT NOT NULL DEFAULT 0,                 -- display order within the pack

  -- ── Content (the actual template blueprint) ──
  sections_json     JSONB NOT NULL DEFAULT '[]'::jsonb,
  theme_json        JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- ── Numbering ──────────────────────
  numbering_key     TEXT,                                   -- 'QT', 'INV', 'AGR'

  -- ── Preview ────────────────────────
  thumbnail_url     TEXT,                                   -- Cloudinary URL of preview image

  -- ── State ──────────────────────────
  is_active         BOOLEAN NOT NULL DEFAULT true,

  -- ── Versioning ─────────────────────
  version           INT NOT NULL DEFAULT 1,                 -- tracks changes to this specific template

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Public read-only (same as industry_packs)
ALTER TABLE public.template_definitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY template_definitions_read_all ON public.template_definitions
  FOR SELECT
  USING (true);


-- ── Update tenant's industry_pack_id to reference the real table ──
-- (This is an ALTER, run after both tables exist)
ALTER TABLE public.tenants
  DROP COLUMN IF EXISTS industry_pack_id;

ALTER TABLE public.tenants
  ADD COLUMN industry_pack_id UUID REFERENCES public.industry_packs(id);


-- ── Helper: Fork pack templates into a tenant ──
-- Called during signup after tenant + pack selection.

CREATE OR REPLACE FUNCTION fork_pack_templates(
  p_tenant_id UUID,
  p_pack_id UUID
)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count INT := 0;
BEGIN
  INSERT INTO public.templates (
    tenant_id, name, subtitle, icon, doc_type, source,
    industry_pack_id, sections_json, theme_json, numbering_key
  )
  SELECT
    p_tenant_id,
    td.name,
    td.subtitle,
    td.icon,
    td.doc_type,
    'default-fork',
    p_pack_id,
    td.sections_json,
    td.theme_json,
    td.numbering_key
  FROM public.template_definitions td
  WHERE td.pack_id = p_pack_id
    AND td.is_active = true
  ORDER BY td.sort_order;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;  -- returns how many templates were forked (e.g. 7)
END;
$$;


-- ── Indexes ──────────────────────────
CREATE INDEX idx_template_definitions_pack ON public.template_definitions (pack_id, sort_order);
CREATE INDEX idx_industry_packs_sort ON public.industry_packs (sort_order) WHERE is_active = true;
