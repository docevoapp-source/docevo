-- =============================================
-- 09 — Exported Files (PDF export history)
-- =============================================
-- Tracks every PDF export for a document.
-- Shown in DocumentInfo screen under "Exports" list.
-- PDFs are stored on-device only (no remote storage).
-- This table just records the metadata.

CREATE TABLE public.exported_files (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  document_id       UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,

  -- ── File Info ──────────────────────
  file_name         TEXT NOT NULL,                          -- "QT-2026-001.pdf"
  file_path         TEXT NOT NULL,                          -- local file URI on device
  file_size_bytes   BIGINT,                                 -- for storage tracking

  -- ── Timestamps ─────────────────────
  exported_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.exported_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY exported_files_own_tenant ON public.exported_files
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
