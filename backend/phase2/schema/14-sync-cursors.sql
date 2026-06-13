-- =============================================
-- 14 — Sync Cursors (per-device sync tracking)
-- =============================================
-- Tracks the last successful sync timestamp for
-- each device. The pull endpoint returns all rows
-- with updated_at > cursor for that device.
--
-- One row per (user, device). A user can have
-- multiple devices (phone + tablet).
--
-- WHAT GETS SYNCED:
-- Yes — ALL data for the logged-in user's tenant.
-- Not just the user's own rows, but the entire
-- tenant's data. This is because team members
-- need to see each other's documents.
--
-- Tables synced (all filtered by tenant_id):
--   ✅ documents      — all docs for the business
--   ✅ templates       — all templates (default + custom)
--   ✅ folders         — all folders
--   ✅ clients         — shared client address book
--   ✅ term_sets       — shared T&C banks
--   ✅ notifications   — user-specific (filtered by user_id too)
--   ✅ number_sequences— shared numbering config
--   ❌ exported_files  — local only (PDF on device, not synced)
--   ❌ activity_log    — pulled on-demand, not synced to SQLite
--   ❌ share_links     — pulled on-demand
--
-- HOW SYNC WORKS:
--
--   Phone A (Ravi)              Server               Phone B (Assistant)
--   ───────────────             ──────               ───────────────────
--   Creates invoice        →    push_changes()
--                                │ writes to Postgres
--                                │
--                           pull_changes()   ←       "give me everything since last sync"
--                                │ returns the invoice
--                                └──────────────→    now has the invoice too
--
--   Pull query for each table:
--     SELECT * FROM documents
--     WHERE tenant_id = get_tenant_id()
--       AND updated_at > {last_pulled_at}
--     ORDER BY updated_at ASC

CREATE TABLE public.sync_cursors (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

  -- ── Device ─────────────────────────
  device_id         TEXT NOT NULL,                          -- unique device identifier (from expo-device)
  device_name       TEXT,                                   -- "Ravi's iPhone" (optional, for display)
  platform          TEXT,                                   -- 'ios', 'android', 'web'

  -- ── Sync state ─────────────────────
  last_pulled_at    TIMESTAMPTZ NOT NULL DEFAULT '1970-01-01T00:00:00Z',
  last_pushed_at    TIMESTAMPTZ NOT NULL DEFAULT '1970-01-01T00:00:00Z',

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (user_id, device_id)
);

-- Auto-update updated_at
CREATE TRIGGER sync_cursors_updated_at
  BEFORE UPDATE ON public.sync_cursors
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS — users can only see/update their own cursors
ALTER TABLE public.sync_cursors ENABLE ROW LEVEL SECURITY;

CREATE POLICY sync_cursors_own_user ON public.sync_cursors
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
