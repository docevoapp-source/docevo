-- =============================================
-- 12 — Share Links (public document access)
-- =============================================
-- When a user shares a document as a link, a row
-- is created here with a unique token. The client
-- (recipient) opens the link in a browser — no app,
-- no account needed.
--
-- Phase 2: basic view-only link.
-- Phase 3: approve, sign, password-protect, expiry.

CREATE TABLE public.share_links (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  document_id       UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,

  -- ── Token ──────────────────────────
  token             TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex'),
                    -- 48-char hex = 192 bits of entropy, unguessable

  -- ── Access control ─────────────────
  password_hash     TEXT,                                   -- bcrypt hash (Phase 3, NULL = no password)
  expires_at        TIMESTAMPTZ,                            -- NULL = never expires
  is_active         BOOLEAN NOT NULL DEFAULT true,          -- can be deactivated without deleting

  -- ── Analytics ──────────────────────
  view_count        INT NOT NULL DEFAULT 0,
  last_viewed_at    TIMESTAMPTZ,

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by        UUID REFERENCES public.users(id)        -- who created the share link
);

-- RLS for authenticated users (managing their share links)
ALTER TABLE public.share_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY share_links_own_tenant ON public.share_links
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());

-- Public read access for share-link renderer Edge Function
-- (uses service_role key, bypasses RLS — no policy needed for anon)
