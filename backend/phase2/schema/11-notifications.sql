-- =============================================
-- 11 — Notifications
-- =============================================
-- In-app notification system.
-- Shown in the Notifications screen (bell icon).
--
-- Types:
--   'trial_reminder'    — "7 days left on your trial"
--   'draft_stale'       — "Draft untouched for 7 days"
--   'export_complete'   — "PDF exported successfully"
--   'team_invite'       — "You've been invited to join X"
--   'share_viewed'      — "Client viewed your quotation" (Phase 3)
--   'payment_received'  — "Payment confirmed for ₹X" (Phase 3)
--
-- payload_json holds type-specific data (document_id, amount, etc.)

CREATE TABLE public.notifications (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Content ────────────────────────
  type              TEXT NOT NULL,                          -- notification type key
  title             TEXT NOT NULL,                          -- "Draft Reminder"
  body              TEXT,                                   -- "Your quotation for Verma..."
  payload_json      JSONB DEFAULT '{}'::jsonb,              -- { documentId, shareId, amount, ... }

  -- ── State ──────────────────────────
  read_at           TIMESTAMPTZ,                            -- NULL = unread, set on tap

  -- ── Targeting ──────────────────────
  user_id           UUID REFERENCES public.users(id),       -- NULL = all tenant members, set = specific user

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY notifications_own_tenant ON public.notifications
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
