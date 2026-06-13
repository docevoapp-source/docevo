-- =============================================
-- 10 — Term Sets (reusable T&C banks)
-- =============================================
-- Saved sets of terms & conditions that can be
-- imported into any template's terms-list block.
-- e.g. "Standard Photography T&C", "Cancellation Policy"
--
-- terms_json stores an array of { title, body } objects.

CREATE TABLE public.term_sets (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Content ────────────────────────
  name              TEXT NOT NULL,                          -- "Standard Photography T&C"
  terms_json        JSONB NOT NULL DEFAULT '[]'::jsonb,     -- [{ title: "Cancellation", body: "..." }, ...]

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER term_sets_updated_at
  BEFORE UPDATE ON public.term_sets
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.term_sets ENABLE ROW LEVEL SECURITY;

CREATE POLICY term_sets_own_tenant ON public.term_sets
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
