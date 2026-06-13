# Phase 2 — Backend Structure

```
backend/phase2/
├── README.md                           ← this file
├── schema/
│   ├── 00-extensions.sql               ← Postgres extensions (uuid, pgcrypto, trigram)
│   ├── 01-tenants.sql                  ← business accounts + branding + subscription
│   ├── 02-users.sql                    ← auth profiles + auto-create on signup trigger
│   ├── 03-tenant-members.sql           ← team roles (owner/member) + invite tracking
│   ├── 04-clients.sql                  ← client address book + lifetime value
│   ├── 05-folders.sql                  ← self-referencing folder hierarchy
│   ├── 06-templates.sql                ← per-tenant templates (forked + custom)
│   ├── 07-documents.sql                ← self-contained document instances
│   ├── 08-number-sequences.sql         ← auto-numbering + atomic claim function
│   ├── 09-exported-files.sql           ← PDF export metadata (files stay on device)
│   ├── 10-term-sets.sql                ← reusable T&C banks
│   ├── 11-notifications.sql            ← typed notification system
│   ├── 12-share-links.sql              ← public document links (192-bit tokens)
│   ├── 13-activity-log.sql             ← audit trail for document timeline
│   ├── 14-sync-cursors.sql             ← per-device sync tracking (syncs ALL tenant data)
│   ├── 15-helpers.sql                  ← shared functions (get_tenant_id, set_updated_at)
│   ├── 16-indexes.sql                  ← 33 indexes (tenant scope, search, sync)
│   ├── 17-industry-packs.sql           ← admin-managed industry catalog + template definitions
│   ├── 18-email-verification.sql       ← verification tracking + tenant verified status
│   ├── 99-full-schema.sql              ← ⬅ SINGLE FILE — paste into Supabase SQL Editor
│   └── TEMPLATE-STORAGE-EXPLAINED.md   ← detailed explanation of how templates are stored
├── seed/
│   ├── README.md                       ← how to use seed data
│   ├── 01-industry-packs.sql           ← 6 industry categories (Photography, Catering, etc.)
│   ├── 02a-templates-photography-catering.sql  ← 14 template blueprints
│   ├── 02b-templates-decoration-planning.sql   ← 14 template blueprints
│   ├── 02c-templates-makeup-dj.sql             ← 14 template blueprints
│   ├── 03-sample-tenant.sql            ← test tenant + clients + folders + docs
│   └── 99-seed-all.sql                 ← ⬅ SINGLE FILE — paste after schema
├── edge-functions/
│   ├── README.md                       ← deploy guide + env vars
│   ├── _shared/                        ← shared utilities (auth, cors, response, supabase)
│   ├── pull-changes/index.ts           ← sync: return rows updated since cursor
│   ├── push-changes/index.ts           ← sync: apply client changes (conflict detection)
│   ├── claim-doc-number/index.ts       ← atomic document numbering (INV-2026-007)
│   ├── generate-share-link/index.ts    ← create public share URL for documents
│   ├── razorpay-webhook/index.ts       ← payment webhook handler
│   └── send-notification/index.ts      ← in-app + push + email notifications
└── migrations/                         ← incremental migrations
    └── (as schema evolves)
```

## Stats

- **16 tables** — covering all entities
- **33 indexes** — optimized for tenant-scoped queries + fuzzy search + sync
- **19 RLS policies** — every table locked down by tenant_id
- **7 functions** — get_tenant_id, set_updated_at, claim_doc_number, fork_pack_templates, etc.

## How to Use

1. Open Supabase Dashboard → SQL Editor
2. Paste the contents of `schema/99-full-schema.sql`
3. Click Run
4. See "Success" → all 16 tables, policies, indexes, triggers are created

## Table Overview

| # | Table | Rows Per Tenant | Purpose |
|---|---|---|---|
| 1 | `industry_packs` | global (6 packs) | Admin-managed industry catalog |
| 2 | `template_definitions` | global (~42 total) | Master template blueprints per pack |
| 3 | `tenants` | 1 | Business account |
| 4 | `users` | 1-5 | Auth profiles (auto-created on sign-in) |
| 5 | `tenant_members` | 1-5 | Team membership + roles |
| 6 | `clients` | 10-500 | Client address book |
| 7 | `folders` | 5-50 | Document organization |
| 8 | `templates` | 7-20 | Working templates (forked + custom) |
| 9 | `documents` | 50-5000 | The main content |
| 10 | `number_sequences` | 5-8 | One per doc type |
| 11 | `exported_files` | 50-5000 | PDF export history |
| 12 | `term_sets` | 2-10 | Reusable T&C banks |
| 13 | `notifications` | 10-100 | In-app notifications |
| 14 | `share_links` | 10-500 | Public document access |
| 15 | `activity_log` | 100-10000 | Audit trail |
| 16 | `sync_cursors` | 1 per device | Sync tracking |
