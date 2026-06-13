-- =============================================
-- 06 — Templates (document blueprints)
-- =============================================
-- A template is structured data: ordered sections,
-- each with typed fields/blocks, plus a theme.
-- NOT HTML — the renderer consumes this structure.
--
-- Three sources:
--   'default-fork' — forked from industry pack (immutable originals live in app bundle)
--   'custom'       — user-created from scratch or fork of a default
--   'blank'        — started from blank slate
--
-- sections_json stores the full TemplateSection[] array.
-- theme_json stores ThemeConfig (presetId + overrides).

CREATE TABLE public.templates (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Identity ───────────────────────
  name              TEXT NOT NULL,                          -- "Royal Quotation v2"
  subtitle          TEXT DEFAULT '',                        -- "Custom wedding package quote"
  icon              TEXT DEFAULT 'document-text-outline',   -- Ionicons name for list display

  -- ── Classification ─────────────────
  doc_type          TEXT NOT NULL                           -- what kind of document this creates
                    CHECK (doc_type IN (
                      'quotation', 'agreement', 'invoice', 'receipt',
                      'checklist', 'challan', 'feedback', 'custom'
                    )),
  source            TEXT NOT NULL DEFAULT 'custom'          -- where this template came from
                    CHECK (source IN ('default-fork', 'custom', 'blank')),

  -- ── Lineage ────────────────────────
  base_template_id  UUID REFERENCES public.templates(id) ON DELETE SET NULL,  -- forked from (custom fork)
  industry_pack_id  UUID,                                   -- which industry pack this was forked from
                                                            -- references industry_packs(id) — FK added after that table exists

  -- ── Content ────────────────────────
  --   sections_json: array of TemplateSection objects
  --   Each section has: id, title, type (info-card|table|terms-list|text-block|signature-row|checklist),
  --   fields array (each field: id, label, type, value, required, options)
  sections_json     JSONB NOT NULL DEFAULT '[]'::jsonb,

  --   theme_json: ThemeConfig object
  --   { presetId: 'royal-maroon', overrides?: { primary?, accent?, ... } }
  theme_json        JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- ── Numbering ──────────────────────
  numbering_key     TEXT,                                   -- links to number_sequences.doc_type
                                                            -- e.g. 'INV' → auto-number as INV-2026-001

  -- ── Display ────────────────────────
  thumbnail_url     TEXT,                                   -- Cloudinary URL of cached preview image
  is_default        BOOLEAN NOT NULL DEFAULT false,         -- "default for this doc_type" flag

  -- ── Usage stats ────────────────────
  use_count         INT NOT NULL DEFAULT 0,                 -- how many documents created from this

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY templates_own_tenant ON public.templates
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
