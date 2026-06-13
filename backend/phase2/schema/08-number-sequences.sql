-- =============================================
-- 08 — Number Sequences (auto-numbering)
-- =============================================
-- One row per (tenant, doc_type). Controls how
-- document numbers are generated:
--   prefix + year (optional) + padded number
--   e.g. "INV-2026-007"
--
-- Phase 1: next_number incremented locally.
-- Phase 2: claimed server-side via Edge Function
-- (SELECT FOR UPDATE) to prevent duplicates across
-- team members. Offline docs get "DRAFT-xxx" until synced.

CREATE TABLE public.number_sequences (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Config ─────────────────────────
  doc_type          TEXT NOT NULL,                          -- 'quotation', 'invoice', etc.
  prefix            TEXT NOT NULL DEFAULT '',               -- 'INV', 'QT', 'AGR', etc.
  include_year      BOOLEAN NOT NULL DEFAULT true,          -- include year in number: INV-2026-007
  next_number       INT NOT NULL DEFAULT 1,                 -- the next number to assign
  padding           INT NOT NULL DEFAULT 3,                 -- zero-pad to this width: 007

  -- ── Constraints ────────────────────
  UNIQUE (tenant_id, doc_type)
);

-- RLS
ALTER TABLE public.number_sequences ENABLE ROW LEVEL SECURITY;

CREATE POLICY number_sequences_own_tenant ON public.number_sequences
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


-- ── Atomic number claim function ─────
-- Called by Edge Function. Uses row-level lock
-- to prevent two team members getting the same number.

CREATE OR REPLACE FUNCTION claim_doc_number(
  p_tenant_id UUID,
  p_doc_type TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_row number_sequences%ROWTYPE;
  v_year TEXT;
  v_number TEXT;
  v_result TEXT;
BEGIN
  -- Lock the row for this tenant + doc_type
  SELECT * INTO v_row
  FROM number_sequences
  WHERE tenant_id = p_tenant_id AND doc_type = p_doc_type
  FOR UPDATE;

  -- If no sequence exists yet, create one with defaults
  IF NOT FOUND THEN
    INSERT INTO number_sequences (tenant_id, doc_type, prefix, next_number)
    VALUES (p_tenant_id, p_doc_type, UPPER(LEFT(p_doc_type, 3)), 1)
    RETURNING * INTO v_row;
  END IF;

  -- Build the formatted number
  v_number := lpad(v_row.next_number::TEXT, v_row.padding, '0');

  IF v_row.include_year THEN
    v_year := EXTRACT(YEAR FROM now())::TEXT;
    v_result := v_row.prefix || '-' || v_year || '-' || v_number;
  ELSE
    v_result := v_row.prefix || '-' || v_number;
  END IF;

  -- Increment for next call
  UPDATE number_sequences
  SET next_number = next_number + 1
  WHERE id = v_row.id;

  RETURN v_result;
END;
$$;
