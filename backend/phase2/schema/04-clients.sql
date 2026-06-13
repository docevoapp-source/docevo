-- =============================================
-- 04 — Clients (address book / contacts)
-- =============================================
-- Stores client contact info for autocomplete
-- in the document editor. When user types a client
-- name, it suggests from this table.
--
-- Phase 2: basic CRUD + autocomplete.
-- Phase 3: client portal, linked documents history.

CREATE TABLE public.clients (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Contact Info ───────────────────
  name              TEXT NOT NULL,                          -- "Verma Family"
  phone             TEXT,                                   -- "+91 98765 43210"
  email             TEXT,
  city              TEXT,
  address           TEXT,

  -- ── Metadata ───────────────────────
  notes             TEXT,                                   -- internal notes about this client
  total_documents   INT NOT NULL DEFAULT 0,                 -- denormalized count for sorting
  total_amount      NUMERIC DEFAULT 0,                      -- lifetime value (sum of invoices)
  last_document_at  TIMESTAMPTZ,                            -- when last doc was created for them

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY clients_own_tenant ON public.clients
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
