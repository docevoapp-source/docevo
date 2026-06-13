-- =============================================
-- 00 — Postgres Extensions
-- =============================================
-- Supabase enables most of these by default.
-- Listed explicitly for self-hosted setups.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- gen_random_uuid() fallback
CREATE EXTENSION IF NOT EXISTS "pgcrypto";        -- gen_random_bytes() for share tokens
CREATE EXTENSION IF NOT EXISTS "pg_trgm";         -- trigram indexes for fuzzy search


-- =============================================
-- 15 — Shared Helper Functions & Triggers
-- =============================================
-- Only functions with NO table dependencies go here.
-- get_tenant_id() is defined later, after the users table.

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
--
-- NOTE: RLS policies are added AFTER get_tenant_id() is created.
-- NOTE: industry_pack_id FK is added AFTER industry_packs table exists.

CREATE TABLE public.tenants (
  -- ── Identity ───────────────────────
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,                          -- "Sharma Photography"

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
--
-- NOTE: RLS policies that use get_tenant_id() are added later.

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


-- =============================================
-- 15b — get_tenant_id() (after users table exists)
-- =============================================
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


-- =============================================
-- 01b + 02b — Deferred RLS policies for tenants & users
-- =============================================
-- These depend on get_tenant_id() which depends on users,
-- so they must come after both tables and the function.

-- ── Tenants RLS ──────────────────────
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenants_own_tenant ON public.tenants
  FOR ALL
  USING (id = get_tenant_id())
  WITH CHECK (id = get_tenant_id());

-- Allow insert during signup (user doesn't have a tenant yet)
CREATE POLICY tenants_insert_on_signup ON public.tenants
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ── Users RLS ────────────────────────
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


-- =============================================
-- 17 — Industry Packs + Template Definitions
-- =============================================
-- Admin-managed catalog. NOT per-tenant.
-- These tables are READ-ONLY for normal users.
-- Only admin (via Supabase dashboard or admin API) can insert/update.
--
-- Flow:
--   1. Admin creates industry_packs (Photography, Catering, etc.)
--   2. Admin creates template_definitions under each pack
--   3. User signs up → picks a pack → app forks the pack's
--      template_definitions into the user's templates table
--
-- ┌─────────────────────┐      ┌──────────────────────────┐
-- │  industry_packs     │ 1──* │  template_definitions    │
-- │  (admin-managed)    │      │  (global, read-only)     │
-- └─────────────────────┘      └──────────────────────────┘
--          │                              │
--          │ user picks at signup         │ forked into
--          ▼                              ▼
-- ┌─────────────────────┐      ┌──────────────────────────┐
-- │  tenants             │      │  templates               │
-- │  .industry_pack_id ──┤      │  (per-tenant, editable)  │
-- └─────────────────────┘      └──────────────────────────┘


-- ── Industry Packs ───────────────────
-- One row per industry category.
-- Shown on the IndustrySelect screen (S-02).

CREATE TABLE public.industry_packs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- ── Identity ───────────────────────
  slug              TEXT UNIQUE NOT NULL,                   -- 'photography', 'catering', 'event-management'
  name              TEXT NOT NULL,                          -- "Photography"
  description       TEXT,                                   -- "Templates for photographers & videographers"
  icon              TEXT NOT NULL DEFAULT 'briefcase-outline', -- Ionicons name shown on card

  -- ── Config ─────────────────────────
  doc_types         JSONB NOT NULL DEFAULT '[]'::jsonb,     -- ["quotation","agreement","invoice","receipt","checklist","challan","feedback"]
  labels_json       JSONB DEFAULT '{}'::jsonb,              -- label overrides: { "event_date": "Wedding Date" }
  sort_order        INT NOT NULL DEFAULT 0,                 -- display order on IndustrySelect screen

  -- ── State ──────────────────────────
  is_active         BOOLEAN NOT NULL DEFAULT true,          -- hide without deleting
  template_count    INT NOT NULL DEFAULT 0,                 -- denormalized count for display ("7 templates")

  -- ── Versioning ─────────────────────
  version           INT NOT NULL DEFAULT 1,                 -- bumped when templates are updated
                                                            -- app checks: local version < server version → re-fork

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- No RLS — industry_packs are public/read-only for all authenticated users.
-- Admin writes via service_role key or Supabase dashboard.
ALTER TABLE public.industry_packs ENABLE ROW LEVEL SECURITY;

CREATE POLICY industry_packs_read_all ON public.industry_packs
  FOR SELECT
  USING (true);  -- everyone can read

-- Only service_role (admin) can insert/update/delete — no policy needed,
-- service_role bypasses RLS by default.


-- ── Template Definitions ─────────────
-- The "master" templates inside each industry pack.
-- These are GLOBAL and READ-ONLY for users.
-- When a user picks a pack, these get forked into
-- their personal templates table as source='default-fork'.

CREATE TABLE public.template_definitions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id           UUID NOT NULL REFERENCES public.industry_packs(id) ON DELETE CASCADE,

  -- ── Identity ───────────────────────
  name              TEXT NOT NULL,                          -- "Quotation"
  subtitle          TEXT DEFAULT '',                        -- "Professional wedding photography quote"
  icon              TEXT DEFAULT 'document-text-outline',

  -- ── Classification ─────────────────
  doc_type          TEXT NOT NULL,                          -- 'quotation', 'invoice', etc.
  sort_order        INT NOT NULL DEFAULT 0,                 -- display order within the pack

  -- ── Content (the actual template blueprint) ──
  sections_json     JSONB NOT NULL DEFAULT '[]'::jsonb,
  theme_json        JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- ── Numbering ──────────────────────
  numbering_key     TEXT,                                   -- 'QT', 'INV', 'AGR'

  -- ── Preview ────────────────────────
  thumbnail_url     TEXT,                                   -- Cloudinary URL of preview image

  -- ── State ──────────────────────────
  is_active         BOOLEAN NOT NULL DEFAULT true,

  -- ── Versioning ─────────────────────
  version           INT NOT NULL DEFAULT 1,                 -- tracks changes to this specific template

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Public read-only (same as industry_packs)
ALTER TABLE public.template_definitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY template_definitions_read_all ON public.template_definitions
  FOR SELECT
  USING (true);


-- ── Add industry_pack_id FK to tenants ───────
-- Now that industry_packs table exists, add the reference.

ALTER TABLE public.tenants
  ADD COLUMN industry_pack_id UUID REFERENCES public.industry_packs(id);


-- ── Indexes for industry packs ───────
CREATE INDEX idx_template_definitions_pack ON public.template_definitions (pack_id, sort_order);
CREATE INDEX idx_industry_packs_sort ON public.industry_packs (sort_order) WHERE is_active = true;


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


-- =============================================
-- 04 — Clients (address book / contacts)
-- =============================================
-- Stores client contact info for autocomplete
-- in the document editor. When user types a client
-- name, it suggests from this table.
--
-- Phase 2: basic CRUD + autocomplete.
-- Phase 3: client portal, linked documents history.

CREATE TABLE public.clients (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Contact Info ───────────────────
  name              TEXT NOT NULL,                          -- "Verma Family"
  phone             TEXT,                                   -- "+91 98765 43210"
  email             TEXT,
  city              TEXT,
  address           TEXT,

  -- ── Metadata ───────────────────────
  notes             TEXT,                                   -- internal notes about this client
  total_documents   INT NOT NULL DEFAULT 0,                 -- denormalized count for sorting
  total_amount      NUMERIC DEFAULT 0,                      -- lifetime value (sum of invoices)
  last_document_at  TIMESTAMPTZ,                            -- when last doc was created for them

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY clients_own_tenant ON public.clients
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


-- =============================================
-- 05 — Folders (document organization)
-- =============================================
-- Self-referencing hierarchy via parent_id.
-- Typical usage: one folder per client/event.
-- UI encourages shallow nesting (≤3 levels).
--
-- Exact 1:1 map of Phase 1 SQLite folders table.

CREATE TABLE public.folders (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Hierarchy ──────────────────────
  parent_id         UUID REFERENCES public.folders(id) ON DELETE CASCADE,  -- NULL = root level

  -- ── Properties ─────────────────────
  name              TEXT NOT NULL,                          -- "Sharma Wedding"
  color             TEXT DEFAULT '#64748B',                 -- tag color for visual grouping
  icon              TEXT DEFAULT 'folder',                  -- icon name (optional)

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER folders_updated_at
  BEFORE UPDATE ON public.folders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

CREATE POLICY folders_own_tenant ON public.folders
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


-- =============================================
-- 06 — Templates (document blueprints)
-- =============================================
-- A template is structured data: ordered sections,
-- each with typed fields/blocks, plus a theme.
-- NOT HTML — the renderer consumes this structure.
--
-- Three sources:
--   'default-fork' — forked from industry pack (immutable originals live in app bundle)
--   'custom'       — user-created from scratch or fork of a default
--   'blank'        — started from blank slate
--
-- sections_json stores the full TemplateSection[] array.
-- theme_json stores ThemeConfig (presetId + overrides).

CREATE TABLE public.templates (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Identity ───────────────────────
  name              TEXT NOT NULL,                          -- "Royal Quotation v2"
  subtitle          TEXT DEFAULT '',                        -- "Custom wedding package quote"
  icon              TEXT DEFAULT 'document-text-outline',   -- Ionicons name for list display

  -- ── Classification ─────────────────
  doc_type          TEXT NOT NULL                           -- what kind of document this creates
                    CHECK (doc_type IN (
                      'quotation', 'agreement', 'invoice', 'receipt',
                      'checklist', 'challan', 'feedback', 'custom'
                    )),
  source            TEXT NOT NULL DEFAULT 'custom'          -- where this template came from
                    CHECK (source IN ('default-fork', 'custom', 'blank')),

  -- ── Lineage ────────────────────────
  base_template_id  UUID REFERENCES public.templates(id) ON DELETE SET NULL,  -- forked from (custom fork)
  industry_pack_id  UUID,                                   -- which industry pack this was forked from
                                                            -- references industry_packs(id) — FK added after that table exists

  -- ── Content ────────────────────────
  --   sections_json: array of TemplateSection objects
  --   Each section has: id, title, type (info-card|table|terms-list|text-block|signature-row|checklist),
  --   fields array (each field: id, label, type, value, required, options)
  sections_json     JSONB NOT NULL DEFAULT '[]'::jsonb,

  --   theme_json: ThemeConfig object
  --   { presetId: 'royal-maroon', overrides?: { primary?, accent?, ... } }
  theme_json        JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- ── Numbering ──────────────────────
  numbering_key     TEXT,                                   -- links to number_sequences.doc_type
                                                            -- e.g. 'INV' → auto-number as INV-2026-001

  -- ── Display ────────────────────────
  thumbnail_url     TEXT,                                   -- Cloudinary URL of cached preview image
  is_default        BOOLEAN NOT NULL DEFAULT false,         -- "default for this doc_type" flag

  -- ── Usage stats ────────────────────
  use_count         INT NOT NULL DEFAULT 0,                 -- how many documents created from this

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY templates_own_tenant ON public.templates
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


-- =============================================
-- 17b — Fork pack templates into a tenant
-- =============================================
-- Defined here because it references both
-- template_definitions and templates tables.

CREATE OR REPLACE FUNCTION fork_pack_templates(
  p_tenant_id UUID,
  p_pack_id UUID
)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count INT := 0;
BEGIN
  INSERT INTO public.templates (
    tenant_id, name, subtitle, icon, doc_type, source,
    industry_pack_id, sections_json, theme_json, numbering_key
  )
  SELECT
    p_tenant_id,
    td.name,
    td.subtitle,
    td.icon,
    td.doc_type,
    'default-fork',
    p_pack_id,
    td.sections_json,
    td.theme_json,
    td.numbering_key
  FROM public.template_definitions td
  WHERE td.pack_id = p_pack_id
    AND td.is_active = true
  ORDER BY td.sort_order;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;  -- returns how many templates were forked (e.g. 7)
END;
$$;


-- =============================================
-- 07 — Documents (filled template instances)
-- =============================================
-- A document is a SELF-CONTAINED snapshot. It stores
-- its own sections_json + theme_json copied from the
-- template at creation time. Deleting or editing a
-- template never corrupts existing documents.
--
-- Lifecycle: draft → final → shared → approved/signed (Phase 3)
--
-- This is the most important table in the system.
-- Most queries, most writes, most sync traffic.

CREATE TABLE public.documents (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Organization ───────────────────
  folder_id         UUID REFERENCES public.folders(id) ON DELETE SET NULL,  -- NULL = root level
  template_id       UUID REFERENCES public.templates(id) ON DELETE SET NULL, -- which template was used
  template_name     TEXT NOT NULL,                          -- snapshot: "Quotation" (survives template deletion)

  -- ── Document Identity ──────────────
  doc_type          TEXT NOT NULL
                    CHECK (doc_type IN (
                      'quotation', 'agreement', 'invoice', 'receipt',
                      'checklist', 'challan', 'feedback', 'custom'
                    )),
  doc_number        TEXT,                                   -- "INV-2026-007" or "DRAFT-xxx" (provisional offline)
  client_name       TEXT,                                   -- denormalized for list display + search

  -- ── Client link ────────────────────
  client_id         UUID REFERENCES public.clients(id) ON DELETE SET NULL,  -- optional link to clients table

  -- ── Status ─────────────────────────
  status            TEXT NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'final', 'shared', 'approved', 'signed')),

  -- ── Content (self-contained) ───────
  --   sections_json: full TemplateSection[] with filled values
  --   Conflict rule on sync: NEVER auto-merge. On conflict → create "(conflict copy)".
  sections_json     JSONB NOT NULL DEFAULT '[]'::jsonb,

  --   theme_json: ThemeConfig snapshot from template at creation time
  theme_json        JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- ── Financials ─────────────────────
  total_amount      NUMERIC,                                -- grand total (denormalized for dashboard KPIs)
  currency          TEXT DEFAULT 'INR',                     -- ISO 4217

  -- ── Authorship ─────────────────────
  created_by        UUID REFERENCES public.users(id),       -- which team member created this
  last_edited_by    UUID REFERENCES public.users(id),       -- last person to edit

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY documents_own_tenant ON public.documents
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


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


-- =============================================
-- 10 — Term Sets (reusable T&C banks)
-- =============================================
-- Saved sets of terms & conditions that can be
-- imported into any template's terms-list block.
-- e.g. "Standard Photography T&C", "Cancellation Policy"
--
-- terms_json stores an array of { title, body } objects.

CREATE TABLE public.term_sets (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── Content ────────────────────────
  name              TEXT NOT NULL,                          -- "Standard Photography T&C"
  terms_json        JSONB NOT NULL DEFAULT '[]'::jsonb,     -- [{ title: "Cancellation", body: "..." }, ...]

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at        TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE TRIGGER term_sets_updated_at
  BEFORE UPDATE ON public.term_sets
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.term_sets ENABLE ROW LEVEL SECURITY;

CREATE POLICY term_sets_own_tenant ON public.term_sets
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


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
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-update updated_at (needed for sync when read_at is set)
CREATE TRIGGER notifications_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY notifications_own_tenant ON public.notifications
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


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


-- =============================================
-- 13 — Activity Log (audit trail)
-- =============================================
-- Records significant actions for the document
-- timeline in DocumentInfo screen and future
-- audit requirements.
--
-- Not every edit — just status changes, exports,
-- shares, deletes, team actions.

CREATE TABLE public.activity_log (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,

  -- ── What happened ──────────────────
  action            TEXT NOT NULL,                          -- 'document.created', 'document.exported', etc.
  entity_type       TEXT NOT NULL,                          -- 'document', 'template', 'folder', 'share_link'
  entity_id         UUID NOT NULL,                          -- ID of the affected row

  -- ── Who did it ─────────────────────
  user_id           UUID REFERENCES public.users(id),       -- NULL for system-generated events

  -- ── Details ────────────────────────
  metadata_json     JSONB DEFAULT '{}'::jsonb,              -- action-specific data
                    -- e.g. { "old_status": "draft", "new_status": "final" }
                    -- e.g. { "file_name": "QT-2026-001.pdf" }
                    -- e.g. { "shared_via": "whatsapp" }

  -- ── Timestamps ─────────────────────
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY activity_log_own_tenant ON public.activity_log
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());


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
--   documents      — all docs for the business
--   templates       — all templates (default + custom)
--   folders         — all folders
--   clients         — shared client address book
--   term_sets       — shared T&C banks
--   notifications   — user-specific (filtered by user_id too)
--   number_sequences— shared numbering config
--   exported_files  — local only (PDF on device, not synced)
--   activity_log    — pulled on-demand, not synced to SQLite
--   share_links     — pulled on-demand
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


-- =============================================
-- 16 — Indexes (performance)
-- =============================================
-- Organized by table. Covers:
-- - Tenant scoping (every query filters by tenant_id)
-- - Common filters (status, doc_type, parent_id)
-- - Search (trigram on name/client_name fields)
-- - Sync (updated_at for cursor-based pull)
-- - Unique constraints already create indexes

-- ── Folders ──────────────────────────
CREATE INDEX idx_folders_tenant         ON public.folders (tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_folders_parent         ON public.folders (tenant_id, parent_id) WHERE deleted_at IS NULL;

-- ── Templates ────────────────────────
CREATE INDEX idx_templates_tenant       ON public.templates (tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_templates_doc_type     ON public.templates (tenant_id, doc_type) WHERE deleted_at IS NULL;
CREATE INDEX idx_templates_source       ON public.templates (tenant_id, source) WHERE deleted_at IS NULL;

-- ── Documents ────────────────────────
CREATE INDEX idx_documents_tenant       ON public.documents (tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_folder       ON public.documents (tenant_id, folder_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_status       ON public.documents (tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_doc_type     ON public.documents (tenant_id, doc_type) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_client       ON public.documents (tenant_id, client_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_created      ON public.documents (tenant_id, created_at DESC) WHERE deleted_at IS NULL;

-- ── Sync cursors (updated_at for pull queries) ──
CREATE INDEX idx_documents_updated      ON public.documents (tenant_id, updated_at);
CREATE INDEX idx_templates_updated      ON public.templates (tenant_id, updated_at);
CREATE INDEX idx_folders_updated        ON public.folders (tenant_id, updated_at);
CREATE INDEX idx_clients_updated        ON public.clients (tenant_id, updated_at);
CREATE INDEX idx_term_sets_updated      ON public.term_sets (tenant_id, updated_at);
CREATE INDEX idx_notifications_updated  ON public.notifications (tenant_id, updated_at);

-- ── Clients ──────────────────────────
CREATE INDEX idx_clients_tenant         ON public.clients (tenant_id) WHERE deleted_at IS NULL;

-- ── Search (trigram) ─────────────────
-- Enables LIKE '%query%' and similarity() queries
CREATE INDEX idx_documents_client_name_trgm ON public.documents USING gin (client_name gin_trgm_ops);
CREATE INDEX idx_clients_name_trgm          ON public.clients USING gin (name gin_trgm_ops);
CREATE INDEX idx_templates_name_trgm        ON public.templates USING gin (name gin_trgm_ops);
CREATE INDEX idx_folders_name_trgm          ON public.folders USING gin (name gin_trgm_ops);

-- ── Exported Files ───────────────────
CREATE INDEX idx_exported_files_document ON public.exported_files (document_id);

-- ── Notifications ────────────────────
CREATE INDEX idx_notifications_tenant    ON public.notifications (tenant_id, created_at DESC);
CREATE INDEX idx_notifications_unread    ON public.notifications (tenant_id, read_at) WHERE read_at IS NULL;

-- ── Share Links ──────────────────────
CREATE INDEX idx_share_links_token       ON public.share_links (token) WHERE is_active = true;
CREATE INDEX idx_share_links_document    ON public.share_links (document_id);

-- ── Activity Log ─────────────────────
CREATE INDEX idx_activity_log_entity     ON public.activity_log (entity_type, entity_id, created_at DESC);
CREATE INDEX idx_activity_log_tenant     ON public.activity_log (tenant_id, created_at DESC);

-- ── Tenant Members ───────────────────
CREATE INDEX idx_tenant_members_tenant   ON public.tenant_members (tenant_id);
CREATE INDEX idx_tenant_members_user     ON public.tenant_members (user_id);
