-- =============================================
-- 01 — Tenants (one per business)
-- =============================================
-- The root entity. Every row in every other table
-- belongs to exactly one tenant. This is the
-- multi-tenancy anchor.
--
-- Maps 1:1 to Phase 1 SQLite `tenants` table.
-- New Phase 2 columns: subscription fields, Cloudinary
-- logo_url (replaces local logo_uri).

CREATE TABLE public.tenants (
  -- ── Identity ───────────────────────
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,                          -- "Sharma Photography"
  industry_pack_id  TEXT NOT NULL DEFAULT 'photography',    -- which industry pack was chosen at signup

  -- ── Owner / Contact ────────────────
  owner_name        TEXT,                                   -- "Ravi Sharma"
  email             TEXT,                                   -- business email (not necessarily auth email)
  phone             TEXT,                                   -- "+91 98200 11223"
  city              TEXT,                                   -- "Mumbai"
  address           TEXT,                                   -- full address (optional)
  website           TEXT,                                   -- "sharmastudios.in" (optional)

  -- ── Tax / Legal ────────────────────
  gst_no            TEXT,                                   -- "27AADCS1234F1ZH" (optional)
  pan_no            TEXT,                                   -- "AADCS1234F" (optional)

  -- ── Branding ───────────────────────
  logo_url          TEXT,                                   -- Cloudinary URL (Phase 2) or local URI (Phase 1)
  brand_color       TEXT DEFAULT '#003FD7',                 -- primary brand color, seeds document themes
  default_theme_json JSONB DEFAULT '{}',                    -- default ThemeConfig for new templates

  -- ── Subscription ───────────────────
  plan              TEXT NOT NULL DEFAULT 'trial'
                    CHECK (plan IN ('trial', 'starter', 'pro', 'business')),
  trial_ends_at     TIMESTAMPTZ,                            -- NULL if not on trial
  plan_expires_at   TIMESTAMPTZ,                            -- current billing period end
  razorpay_customer_id  TEXT,                               -- Razorpay customer ID (Phase 2)
  razorpay_subscription_id TEXT,                            -- active subscription ID

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ                             -- soft delete
);

-- Auto-update updated_at
CREATE TRIGGER tenants_updated_at
  BEFORE UPDATE ON public.tenants
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenants_own_tenant ON public.tenants
  FOR ALL
  USING (id = get_tenant_id())
  WITH CHECK (id = get_tenant_id());

-- Allow insert during signup (user doesn't have a tenant yet)
CREATE POLICY tenants_insert_on_signup ON public.tenants
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);
