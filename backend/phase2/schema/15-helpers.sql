-- =============================================
-- 15 — Shared Helper Functions & Triggers
-- =============================================

-- ── Get current user's tenant_id from JWT ────
-- Used by every RLS policy. SECURITY DEFINER so it
-- can read the users table regardless of RLS on users.

CREATE OR REPLACE FUNCTION get_tenant_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT tenant_id FROM public.users WHERE id = auth.uid()
$$;


-- ── Auto-update updated_at on row change ─────
-- Applied to every table that has an updated_at column.

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


-- ── Soft-delete helper ───────────────────────
-- Instead of DELETE, sets deleted_at = now().
-- Usage: UPDATE table SET deleted_at = now() WHERE id = ?

CREATE OR REPLACE FUNCTION soft_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.deleted_at = now();
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
