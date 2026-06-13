-- =============================================
-- 00 — Postgres Extensions
-- =============================================
-- Supabase enables most of these by default.
-- Listed explicitly for self-hosted setups.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- gen_random_uuid() fallback
CREATE EXTENSION IF NOT EXISTS "pgcrypto";        -- gen_random_bytes() for share tokens
CREATE EXTENSION IF NOT EXISTS "pg_trgm";         -- trigram indexes for fuzzy search
