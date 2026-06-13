-- =============================================
-- 03 — Tenant Members (team membership + roles)
-- =============================================
-- Links users to tenants with a role.
-- Phase 2: owner + member.
-- Phase 3: could add 'viewer', 'admin', etc.
--
-- The owner row is created during signup.
-- Member rows are created via team invite flow.

CREATE TABLE public.tenant_members (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

  -- ── Role ───────────────────────────
  role              TEXT NOT NULL DEFAULT 'member'
                    CHECK (role IN ('owner', 'member')),

  -- ── Invite tracking ────────────────
  invited_by        UUID REFERENCES public.users(id),       -- who sent the invite
  invited_email     TEXT,                                   -- email the invite was sent to
  invited_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  joined_at         TIMESTAMPTZ,                            -- NULL = pending invite, set on accept

  -- ── Constraints ────────────────────
  UNIQUE (tenant_id, user_id)
);

-- RLS
ALTER TABLE public.tenant_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_members_own_tenant ON public.tenant_members
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
