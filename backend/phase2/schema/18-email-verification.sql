-- =============================================
-- 18 — Email Verification
-- =============================================
-- HOW EMAIL GETS VERIFIED (depends on sign-in method):
--
-- ┌─────────────────────────┬──────────────────────────────────────────────┐
-- │ Sign-In Method          │ How Email is Verified                       │
-- ├─────────────────────────┼──────────────────────────────────────────────┤
-- │ Google Sign-In          │ Already verified by Google.                 │
-- │                         │ auth.users.email_confirmed_at is set        │
-- │                         │ automatically by Supabase.                  │
-- ├─────────────────────────┼──────────────────────────────────────────────┤
-- │ Apple Sign-In           │ Already verified by Apple.                  │
-- │                         │ auth.users.email_confirmed_at is set        │
-- │                         │ automatically by Supabase.                  │
-- ├─────────────────────────┼──────────────────────────────────────────────┤
-- │ Email Magic Link        │ User clicks the link in their email.        │
-- │                         │ That click IS the verification.             │
-- │                         │ auth.users.email_confirmed_at is set        │
-- │                         │ when they click the magic link.             │
-- └─────────────────────────┴──────────────────────────────────────────────┘
--
-- WHERE IS IT STORED?
--
-- Supabase stores verification in auth.users (managed by Supabase, not us):
--
--   auth.users.email                → the user's email
--   auth.users.email_confirmed_at   → TIMESTAMPTZ, NULL = not verified
--   auth.users.raw_user_meta_data   → JSON with name, avatar from Google/Apple
--
-- We DO NOT duplicate this in public.users.
-- To check if a user's email is verified, query:
--
--   SELECT email_confirmed_at IS NOT NULL AS is_verified
--   FROM auth.users WHERE id = auth.uid();
--
-- Or in the app (Supabase JS client):
--
--   const { data: { user } } = await supabase.auth.getUser();
--   const isVerified = !!user?.email_confirmed_at;


-- ── Add email_verified as a COMPUTED view for convenience ──
-- This view joins public.users with auth.users to surface
-- verification status without exposing the auth schema.

CREATE OR REPLACE VIEW public.user_profiles AS
SELECT
  u.id,
  u.tenant_id,
  u.full_name,
  u.email,
  u.phone,
  u.avatar_url,
  (au.email_confirmed_at IS NOT NULL) AS email_verified,
  au.last_sign_in_at,
  au.raw_user_meta_data ->> 'avatar_url' AS auth_avatar_url,
  u.created_at,
  u.updated_at
FROM public.users u
JOIN auth.users au ON au.id = u.id;


-- ── Tenant verification status ───────
-- A tenant is "verified" when at least one owner
-- has a verified email. We track this on the tenant
-- for quick display (green checkmark on business profile).

ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT false;

-- This gets set to true by an Edge Function or trigger
-- after the owner's email is confirmed.

CREATE OR REPLACE FUNCTION check_tenant_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- If the user who just signed in has a confirmed email,
  -- mark their tenant as verified.
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    UPDATE public.tenants
    SET is_verified = true
    WHERE id = (SELECT tenant_id FROM public.users WHERE id = NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_email_confirmed
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW
  WHEN (NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL)
  EXECUTE FUNCTION check_tenant_verification();
