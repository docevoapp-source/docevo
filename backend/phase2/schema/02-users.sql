-- =============================================
-- 02 — Users (app profile linked to Supabase Auth)
-- =============================================
-- Each user maps 1:1 to a Supabase Auth user (auth.users).
-- The `id` is the same UUID as auth.users.id.
-- A user belongs to exactly one tenant (via tenant_members),
-- but we denormalize tenant_id here for fast RLS lookups.
--
-- Google/Apple sign-in creates the auth.users row automatically.
-- This table stores the app-level profile.

CREATE TABLE public.users (
  -- ── Identity ───────────────────────
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id         UUID REFERENCES public.tenants(id),     -- NULL during signup, set after tenant creation
  full_name         TEXT,                                   -- "Ravi Sharma"
  email             TEXT,                                   -- synced from auth, display purposes
  phone             TEXT,

  -- ── Profile ────────────────────────
  avatar_url        TEXT,                                   -- Cloudinary URL

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-update updated_at
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users can read/update their own row
CREATE POLICY users_own_row ON public.users
  FOR ALL
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Users can read other members of the same tenant (for team features)
CREATE POLICY users_same_tenant ON public.users
  FOR SELECT
  USING (tenant_id = get_tenant_id());

-- Allow insert during signup
CREATE POLICY users_insert_on_signup ON public.users
  FOR INSERT
  WITH CHECK (id = auth.uid());


-- ── Auto-create user profile on auth signup ──
-- Supabase Auth trigger: when a new user signs up,
-- automatically create a row in public.users.

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
