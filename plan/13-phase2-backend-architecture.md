# 13 — Phase 2 Backend Architecture (Complete)

> Full backend architecture for Docevo Phase 2: what's built, how it connects, and what's remaining.

---

## 1. System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        EXPO APP (Client)                        │
│  React Native 0.81 · Expo SDK 54 · TypeScript Strict            │
│                                                                 │
│  ┌──────────┐  ┌──────────────┐  ┌───────────┐  ┌───────────┐  │
│  │ SQLite   │  │ AuthContext   │  │ SyncEngine│  │ Cloudinary│  │
│  │ (local)  │  │ (Supabase)   │  │ (push/pull│  │ (images)  │  │
│  │          │  │              │  │  dirty q) │  │           │  │
│  └────┬─────┘  └──────┬───────┘  └─────┬─────┘  └─────┬─────┘  │
│       │               │               │               │         │
└───────┼───────────────┼───────────────┼───────────────┼─────────┘
        │               │               │               │
        │         HTTPS │          HTTPS│          HTTPS│
        │               │               │               │
┌───────┼───────────────┼───────────────┼───────────────┼─────────┐
│       │      SUPABASE │               │               │         │
│       │    ┌──────────▼───────────┐   │               │         │
│       │    │  Supabase Auth       │   │               │         │
│       │    │  Google · Apple ·    │   │               │         │
│       │    │  Email Magic Link   │   │               │         │
│       │    │  JWT tokens         │   │               │         │
│       │    └──────────┬──────────┘   │               │         │
│       │               │              │               │         │
│       │    ┌──────────▼──────────────▼──────────┐    │         │
│       │    │        Edge Functions (Deno)        │    │         │
│       │    │                                     │    │         │
│       │    │  pull-changes     push-changes      │    │         │
│       │    │  claim-doc-number generate-share-link│   │         │
│       │    │  razorpay-webhook send-notification  │    │         │
│       │    └──────────┬─────────────────────────┘    │         │
│       │               │                              │         │
│       │    ┌──────────▼──────────────────────────┐   │         │
│       │    │        PostgreSQL 17                 │   │         │
│       │    │  16 tables · 19 RLS policies        │   │         │
│       │    │  33 indexes · 7 functions           │   │         │
│       │    │  Multi-tenant by tenant_id          │   │         │
│       │    └─────────────────────────────────────┘   │         │
│       │                                              │         │
└───────┼──────────────────────────────────────────────┼─────────┘
        │                                              │
        │    ┌─────────────────────────────────────────▼─────────┐
        │    │              CLOUDINARY                            │
        │    │  Cloud: dqehxslde                                 │
        │    │  Preset: docevo_unsigned (direct upload from app) │
        │    │  Folders: docevo/{tenant_id}/logo|avatars|...     │
        │    └───────────────────────────────────────────────────┘
        │
        │    ┌─────────────────────────────────────────┐
        │    │          EXTERNAL SERVICES              │
        │    │  Sentry — crash monitoring              │
        │    │  PostHog — product analytics            │
        │    │  Resend — transactional email            │
        │    │  Razorpay — payment gateway (Sprint 4)  │
        │    │  Expo Push — push notifications          │
        │    └─────────────────────────────────────────┘
        │
  (Phase 1: SQLite only, no network — still works offline)
```

---

## 2. Database Schema — 16 Tables

### 2.1 Table Map

```
                    ┌───────────────────┐
                    │  industry_packs   │ ← global, admin-managed (6 packs)
                    │  (Photography,    │
                    │   Catering, etc.) │
                    └────────┬──────────┘
                             │ 1:N
                    ┌────────▼──────────┐
                    │ template_         │ ← global, read-only (42 total)
                    │ definitions       │
                    └────────┬──────────┘
                             │ forked into
              ┌──────────────┼──────────────┐
              │              │              │
    ┌─────────▼──────┐  ┌───▼────────┐  ┌──▼──────────────┐
    │    tenants      │  │  templates │  │  users           │
    │  (1 per biz)   │  │  (per-     │  │  (auth profile)  │
    │                │  │   tenant)  │  │                  │
    └───┬──────┬─────┘  └────────────┘  └────────┬─────────┘
        │      │                                  │
        │      │     ┌───────────────────┐        │
        │      │     │  tenant_members   │◄───────┘
        │      │     │  (owner/member)   │
        │      │     └───────────────────┘
        │      │
   ┌────┼──────┼──────┬──────────┬────────────┬──────────┐
   │    │      │      │          │            │          │
┌──▼──┐ │  ┌───▼──┐ ┌─▼────┐ ┌──▼─────┐ ┌───▼────┐ ┌───▼─────┐
│docs │ │  │folder│ │client│ │term_   │ │number_ │ │notifi-  │
│     │ │  │      │ │      │ │sets    │ │seqs    │ │cations  │
└──┬──┘ │  └──────┘ └──────┘ └────────┘ └────────┘ └─────────┘
   │    │
┌──▼──┐ │  ┌────────────┐  ┌─────────────┐  ┌──────────────┐
│share│ │  │ exported_   │  │ activity_   │  │ sync_        │
│links│ │  │ files       │  │ log         │  │ cursors      │
└─────┘ │  └─────────────┘  └─────────────┘  └──────────────┘
        │
   (All tables have tenant_id + RLS isolation)
```

### 2.2 Table Details

| # | Table | Key Columns | RLS | Purpose |
|---|---|---|---|---|
| 1 | `tenants` | id, name, owner_name, email, phone, city, plan, industry_pack_id | By id = get_tenant_id() | Business account (branding, subscription, contact) |
| 2 | `users` | id (FK→auth.users), tenant_id, full_name, email, avatar_url | Own row + same tenant read | Auth profile (auto-created on signup via trigger) |
| 3 | `industry_packs` | id, slug, name, doc_types, template_count, version | Public read | Admin-managed industry categories (6 packs) |
| 4 | `template_definitions` | id, pack_id, name, doc_type, sections_json, theme_json | Public read | Master template blueprints per pack (42 total) |
| 5 | `tenant_members` | tenant_id, user_id, role (owner/member), status | By tenant_id | Team membership + invite tracking |
| 6 | `clients` | tenant_id, name, phone, email, city, total_spent | By tenant_id | Client address book with lifetime value |
| 7 | `folders` | tenant_id, parent_id (self-ref), name, color | By tenant_id | Self-referencing folder tree |
| 8 | `templates` | tenant_id, doc_type, source, sections_json, theme_json | By tenant_id | Per-tenant working templates (forked + custom) |
| 9 | `documents` | tenant_id, template_id, folder_id, doc_number, status, sections_json | By tenant_id | Self-contained documents with theme snapshot |
| 10 | `number_sequences` | tenant_id, doc_type, prefix, next_number, padding | By tenant_id | Auto-numbering per doc type (INV-2026-007) |
| 11 | `exported_files` | tenant_id, document_id, file_name, file_path | By tenant_id | PDF export history (files stay on device) |
| 12 | `term_sets` | tenant_id, name, terms_json | By tenant_id | Reusable Terms & Conditions banks |
| 13 | `notifications` | tenant_id, user_id, type, title, body, read | By tenant_id + user_id | In-app notification system |
| 14 | `share_links` | tenant_id, document_id, token (48-char hex), expires_at, password_hash | By tenant_id | Public document links (unguessable tokens) |
| 15 | `activity_log` | tenant_id, entity_type, entity_id, action, actor_id, metadata_json | By tenant_id | Audit trail for document timeline |
| 16 | `sync_cursors` | user_id, device_id, last_pulled_at, last_pushed_at | By user_id | Per-device sync tracking |

### 2.3 Key Functions

| Function | Language | Purpose |
|---|---|---|
| `get_tenant_id()` | SQL | Returns current user's tenant_id from JWT — used in every RLS policy |
| `set_updated_at()` | plpgsql | Trigger: auto-updates `updated_at` on row change |
| `soft_delete()` | plpgsql | Trigger: sets `deleted_at` + `updated_at` |
| `handle_new_user()` | plpgsql | Trigger on `auth.users` INSERT: auto-creates `public.users` row |
| `claim_doc_number()` | plpgsql | Atomic SELECT FOR UPDATE + increment — returns formatted number (INV-2026-007) |
| `fork_pack_templates()` | plpgsql | Copies template_definitions into tenant's templates table on signup |

### 2.4 Security — RLS Pattern

Every table (except global industry_packs/template_definitions) uses this pattern:

```sql
ALTER TABLE public.<table> ENABLE ROW LEVEL SECURITY;

CREATE POLICY <table>_tenant_isolation ON public.<table>
  FOR ALL
  USING (tenant_id = get_tenant_id())
  WITH CHECK (tenant_id = get_tenant_id());
```

`get_tenant_id()` reads the `tenant_id` from `public.users` where `id = auth.uid()` (the JWT subject).

This means:
- Every query automatically filters by the logged-in user's tenant
- Cross-tenant data access is impossible (enforced at the DB layer, not app code)
- No application-level authorization checks needed for tenant isolation

---

## 3. Edge Functions — 6 Deployed

All functions live at: `https://ptowydxccxsnlnbawsyy.supabase.co/functions/v1/<name>`

### 3.1 Sync Functions

#### `pull-changes` (JWT auth)

**Purpose:** Returns all rows changed since the device's last sync cursor.

```
POST /functions/v1/pull-changes
Authorization: Bearer <user-jwt>
Body: { last_pulled_at: "2026-06-12T10:00:00Z", device_id: "abc123", tables?: ["documents"] }

Response: {
  changes: {
    documents: [ {...}, {...} ],
    templates: [ {...} ],
    folders: [],
    ...
  },
  timestamp: "2026-06-13T10:00:00Z"   ← new cursor
}
```

**How it works:**
1. Validates JWT → extracts userId + tenantId
2. Captures server timestamp BEFORE querying (prevents missed rows)
3. For each synced table: `SELECT * WHERE tenant_id = ? AND updated_at > cursor`
4. Returns all changed rows grouped by table
5. Updates `sync_cursors` with new timestamp

**Synced tables:** documents, templates, folders, clients, term_sets, notifications, number_sequences

#### `push-changes` (JWT auth)

**Purpose:** Receives dirty queue from mobile app, applies to Postgres with conflict detection.

```
POST /functions/v1/push-changes
Authorization: Bearer <user-jwt>
Body: {
  device_id: "abc123",
  changes: [
    { table: "documents", id: "uuid-1", data: {...} },
    { table: "folders", id: "uuid-2", data: {...}, deleted_at: "2026-06-13T..." }
  ]
}

Response: {
  applied: 5,
  conflicts: [
    { table: "documents", id: "uuid-1", server_version: {...}, reason: "document_conflict" }
  ],
  timestamp: "2026-06-13T10:00:00Z"
}
```

**Conflict rules:**
- **documents.sections_json** → NEVER auto-merge → returns `document_conflict` → client creates a conflict copy
- **Everything else** → last-write-wins by `updated_at` timestamp
- If server has newer `updated_at` → returns `newer_on_server` conflict → client updates local copy with server version

**Security:** Forces `tenant_id` on every row to match JWT tenant — prevents cross-tenant writes.

### 3.2 Business Logic Functions

#### `claim-doc-number` (JWT auth)

**Purpose:** Atomic document numbering — prevents duplicates when team members create documents simultaneously.

```
POST /functions/v1/claim-doc-number
Authorization: Bearer <user-jwt>
Body: { doc_type: "invoice" }

Response: { doc_number: "INV-2026-007" }
```

**How it works:** Calls Postgres function `claim_doc_number(p_tenant_id, p_doc_type)` which does `SELECT FOR UPDATE` on `number_sequences`, increments the counter, and returns the formatted number.

**Offline handling:** App assigns `DRAFT-{uuid}` locally → replaces with real number on next sync.

#### `generate-share-link` (JWT auth)

**Purpose:** Creates a public URL for sharing documents with clients (no app needed).

```
POST /functions/v1/generate-share-link
Authorization: Bearer <user-jwt>
Body: { document_id: "uuid", expires_in_hours: 72, password: "secret123" }

Response: {
  share_link: {
    id: "uuid",
    token: "a1b2c3...48chars",
    url: "https://share.docevo.app/a1b2c3...",
    expires_at: "2026-06-16T10:00:00Z",
    has_password: true
  }
}
```

**Security:** Token is 48-character hex (192-bit) generated by Postgres `gen_random_bytes(24)`. Password is bcrypt-hashed. Document ownership verified before creating link.

### 3.3 External Integration Functions

#### `razorpay-webhook` (No JWT — webhook signature)

**Purpose:** Handles Razorpay payment callbacks, updates tenant subscription.

```
POST /functions/v1/razorpay-webhook
X-Razorpay-Signature: <hmac-sha256>
Body: { event: "subscription.activated", payload: { subscription: { entity: {...} } } }
```

**Events handled:**
| Event | Action |
|---|---|
| `subscription.activated` | Set tenant plan + expiry |
| `subscription.charged` | Extend plan expiry |
| `subscription.cancelled` | Downgrade to trial |
| `payment.captured` | Insert payment notification for owner |

**Security:** HMAC-SHA256 signature verification using `RAZORPAY_WEBHOOK_SECRET`.

#### `send-notification` (No JWT — service API key)

**Purpose:** Multi-channel notification dispatch (called by other edge functions or DB triggers).

```
POST /functions/v1/send-notification
Authorization: Bearer <SERVICE_API_KEY>
Body: {
  tenant_id: "uuid",
  user_id: "uuid",        // optional — omit to notify all tenant members
  type: "success",
  title: "Document shared",
  body: "Priya viewed your quotation",
  channels: ["in_app", "push", "email"]
}

Response: { sent: { in_app: 1, push: 1, email: 1 } }
```

**Channels:**
| Channel | How | Service |
|---|---|---|
| `in_app` | INSERT into `notifications` table | Supabase Postgres |
| `push` | POST to Expo Push API | `exp.host/--/api/v2/push/send` |
| `email` | POST to Resend API | `api.resend.com/emails` |

**Email template:** Branded HTML with Docevo styling (primary blue `#003FD7`, Plus Jakarta Sans font).

---

## 4. Authentication Architecture

### 4.1 Auth Flow

```
┌─────────────────────────────────────────────────┐
│              SIGN IN SCREEN                     │
│                                                 │
│  ┌─────────────────────────────────────────┐    │
│  │  Continue with Google      (primary)    │    │
│  └─────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────┐    │
│  │  Continue with Apple       (iOS only)   │    │
│  └─────────────────────────────────────────┘    │
│                                                 │
│  ──────────── or ────────────                   │
│                                                 │
│  ┌─────────────────────────────────────────┐    │
│  │  Sign in with Email                     │    │
│  └─────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
         │               │               │
   Google OAuth    Apple Auth     Email Magic Link
         │               │               │
         ▼               ▼               ▼
  ┌──────────────────────────────────────────────┐
  │          Supabase Auth                        │
  │  signInWithIdToken()   signInWithOtp()        │
  │          │                                    │
  │          ▼                                    │
  │  JWT issued → stored in expo-secure-store     │
  │  auth.users row created → triggers            │
  │  handle_new_user() → public.users created     │
  └──────────────────────────────────────────────┘
```

### 4.2 Auth Providers (configured in Supabase)

| Provider | Status | Client IDs |
|---|---|---|
| Google OAuth | Configured | Web, Android, iOS — see Google Cloud Console and `.env` |
| Apple Sign-In | Skipped (Sprint 4) | Needs Apple Developer account ($99/yr) |
| Email Magic Link | Configured | Built-in Supabase SMTP |

### 4.3 Token Flow

```
1. User taps "Continue with Google"
2. expo-auth-session opens Google consent screen
3. Google returns id_token
4. App calls supabase.auth.signInWithIdToken({ provider: 'google', token: id_token })
5. Supabase validates token, creates/finds auth.users row
6. Trigger handle_new_user() creates public.users row (if new)
7. Supabase returns JWT (access_token + refresh_token)
8. App stores JWT in expo-secure-store
9. All API calls include: Authorization: Bearer <access_token>
10. Token auto-refreshes via supabase-js client
```

### 4.4 Current App State (Phase 1 → Phase 2 upgrade)

**Current AuthContext (mock):**
```typescript
// src/context/AuthContext.tsx — Phase 1 (mock)
const [isLoggedIn, setIsLoggedIn] = useState(true);  // always logged in
const signIn = () => setIsLoggedIn(true);             // no real auth
const signOut = () => setIsLoggedIn(false);
```

**Phase 2 upgrade:** Replace with Supabase Auth, JWT storage, token refresh, Google/Apple/Email flows.

---

## 5. Sync Engine Architecture

### 5.1 How Sync Works

```
┌──────────────────┐                    ┌──────────────────┐
│    EXPO APP       │                    │    SUPABASE      │
│                  │                    │    POSTGRES      │
│  ┌────────────┐  │   1. PUSH first   │                  │
│  │ dirty_queue│──┼───────────────────►│  push-changes    │
│  │ (SQLite)   │  │   changes[]       │  edge function   │
│  └────────────┘  │                    │      │           │
│                  │   2. PULL second   │      ▼           │
│  ┌────────────┐  │◄───────────────────┤  pull-changes    │
│  │ local      │  │   changes by      │  edge function   │
│  │ tables     │  │   table + cursor  │                  │
│  └────────────┘  │                    │                  │
│                  │   3. Apply to      │                  │
│  cursor saved    │   local SQLite     │                  │
│  for next sync   │                    │                  │
└──────────────────┘                    └──────────────────┘
```

### 5.2 Sync Timing

| Trigger | When | What |
|---|---|---|
| Background sync | Every 30 seconds when online | `syncAll()` (push then pull) |
| Foreground sync | App comes to foreground (AppState → active) | `syncAll()` |
| Manual sync | User taps sync button | `syncAll()` |
| First sync | After sign-in / link-local-to-cloud | Full push of all local data |

### 5.3 Dirty Queue (local SQLite)

```sql
-- Added to local SQLite schema
CREATE TABLE dirty_queue (
  id TEXT PRIMARY KEY,
  table_name TEXT NOT NULL,     -- 'documents', 'templates', etc.
  row_id TEXT NOT NULL,         -- UUID of the changed row
  data TEXT NOT NULL,           -- JSON stringified row
  deleted_at TEXT,              -- NULL for create/update, ISO for delete
  created_at TEXT DEFAULT (datetime('now'))
);
```

Every CRUD operation writes to `dirty_queue`. On sync, all queued rows are pushed to `push-changes`, then cleared on success.

### 5.4 Conflict Resolution

| Scenario | Rule | Action |
|---|---|---|
| Client newer than server | Client wins | Server row overwritten |
| Server newer than client (non-document) | Server wins (last-write-wins) | Client updates local copy |
| Server newer than client (document.sections_json) | NEVER auto-merge | Create local conflict copy: "(conflict copy) — Original Name" |
| Soft-delete | Always applied | `deleted_at` set, row kept for sync |

### 5.5 "Link Local to Cloud" Migration

When a Phase 1 user signs up for the first time:

```typescript
async function linkLocalToCloud(tenantId: string) {
  // 1. Re-tag all local rows with real tenant UUID
  await db.execAsync(`UPDATE documents SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);
  await db.execAsync(`UPDATE templates SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);
  await db.execAsync(`UPDATE folders SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);

  // 2. Add everything to dirty queue → will push on next sync
  const docs = await db.getAllAsync('SELECT * FROM documents');
  for (const doc of docs) {
    await db.runAsync(
      'INSERT INTO dirty_queue (id, table_name, row_id, data) VALUES (?, ?, ?, ?)',
      [generateId(), 'documents', doc.id, JSON.stringify(doc)]
    );
  }

  // 3. Trigger sync
  await syncAll();
}
```

---

## 6. Image Pipeline (Cloudinary)

### 6.1 Upload Flow

```
App (ImagePicker)  ──►  Cloudinary (unsigned upload)  ──►  CDN URL saved to DB
                         POST /v1_1/dqehxslde/image/upload
                         { file, upload_preset: "docevo_unsigned",
                           folder: "docevo/{tenant_id}/logo" }
```

### 6.2 Folder Structure

```
docevo/                              ← base folder (set in upload preset)
├── {tenant_id}/
│   ├── logo/
│   │   └── business-logo.png        ← one per business
│   ├── avatars/
│   │   └── {user_id}.jpg            ← one per team member
│   ├── templates/
│   │   └── {template_id}.jpg        ← auto-generated preview
│   └── documents/
│       └── {doc_id}.jpg             ← document preview (Phase 3)
```

### 6.3 URL Transformations (no server needed)

```
Original:  https://res.cloudinary.com/dqehxslde/image/upload/docevo/tenant123/logo/logo.png
Resized:   https://res.cloudinary.com/dqehxslde/image/upload/w_200,h_200,c_fill,f_auto/docevo/tenant123/logo/logo.png
Thumbnail: https://res.cloudinary.com/dqehxslde/image/upload/w_96,h_96,c_thumb,g_face,f_auto/docevo/tenant123/avatars/user1.jpg
```

---

## 7. Monitoring & Analytics

### 7.1 Sentry (Error Monitoring)

- **DSN:** `https://c97e633df05c2adec927abaa951e8de2@o4511557216698368.ingest.us.sentry.io/4511557495095296`
- **Platform:** React Native (via `sentry-expo`)
- **What it captures:** crashes, unhandled exceptions, JS errors, native crashes
- **Free tier:** 5,000 events/month

### 7.2 PostHog (Product Analytics)

- **Project ID:** 468680
- **API Key:** `phc_r6VY3rFL6PYgk14RzHJCoYdnDHsS22qvRC4MDKRnD9oR`
- **Host:** `https://us.posthog.com`
- **Platform:** React Native (via `posthog-react-native`)
- **What it tracks:** screen views, button taps, feature usage, user funnels
- **Free tier:** 1,000,000 events/month

---

## 8. Payment Architecture (Sprint 4)

### 8.1 Razorpay Subscription Flow

```
App                          Razorpay                      Edge Function
 │                              │                              │
 │  1. User taps "Upgrade"      │                              │
 │  2. Create checkout session  │                              │
 │──────────────────────────────►                              │
 │  3. Razorpay payment page    │                              │
 │◄──────────────────────────────                              │
 │  4. User pays                │                              │
 │──────────────────────────────►                              │
 │                              │  5. Webhook callback         │
 │                              │──────────────────────────────►│
 │                              │  subscription.activated       │
 │                              │                              │
 │                              │  6. Update tenant plan       │
 │                              │  in Postgres                  │
 │                              │                              │
 │  7. Next sync picks up       │                              │
 │  plan change                 │                              │
```

### 8.2 Plans

| Plan | Price | Limits |
|---|---|---|
| Trial | Free (14 days) | 10 documents, 1 team member |
| Starter | TBD | 100 documents, 2 team members |
| Pro | TBD | Unlimited documents, 5 team members |
| Business | TBD | Unlimited everything |

---

## 9. Credential Map

### 9.1 Where Everything Lives

| Credential | Location | Purpose |
|---|---|---|
| Supabase URL | `https://ptowydxccxsnlnbawsyy.supabase.co` | API base URL |
| Supabase Anon Key | Supabase Dashboard → Settings → API | Client-side API calls |
| Supabase Service Role Key | Supabase Dashboard → Settings → API | Edge function admin calls |
| Google Web Client ID + Secret | `.env` + Supabase Auth config | Google Sign-In via Supabase |
| Google Android Client ID | `.env` | Google Sign-In in Android app |
| Google iOS Client ID | `.env` | Google Sign-In in iOS app |
| Cloudinary Cloud Name | `.env` → `dqehxslde` | Image uploads |
| Cloudinary Upload Preset | `.env` → `docevo_unsigned` | Unsigned upload config |
| Sentry DSN | `.env` | Error monitoring |
| PostHog API Key | `.env` | Product analytics |
| Resend API Key | `.env` | Transactional email |
| Razorpay Test Key/Secret | `.env` | Payment gateway (test mode) |
| Service API Key | `.env` | Internal edge function auth |

### 9.2 File Locations

```
backend/phase2/edge-functions/.env              ← All API keys (gitignored)
backend/phase2/credentials/google-oauth/        ← Google credential files (gitignored)
  ├── web-client.json
  ├── android-client.json
  └── ios-client.plist
```

---

## 10. App-Side Files to Create

These files wire the backend into the Expo app:

### Sprint 2: Auth

| File | Purpose |
|---|---|
| `src/services/supabase.ts` | Supabase client init with anon key, auth persistence via expo-secure-store |
| `src/context/AuthContext.tsx` | Upgrade mock → real Supabase Auth (Google, Apple, Email Magic Link, token refresh) |

### Sprint 3: Sync

| File | Purpose |
|---|---|
| `src/services/sync.ts` | Sync engine — pushChanges(), pullChanges(), syncAll(), conflict handling |
| `src/hooks/useSync.ts` | Background sync hook — 30s interval when online, foreground trigger |
| `src/hooks/useNetworkStatus.ts` | Online/offline detection via `@react-native-community/netinfo` |

### Sprint 4: Cloud Features

| File | Purpose |
|---|---|
| `src/services/cloudinary.ts` | Image upload + URL generation with transformations |
| `src/services/shareLink.ts` | Share link creation via edge function + URL building |
| `src/services/notifications.ts` | Push token registration (Expo), notification fetch/mark-read |

### Sprint 5: Monitoring

| Integration | Package | Init Location |
|---|---|---|
| Sentry | `sentry-expo` | `App.tsx` (wrap root) |
| PostHog | `posthog-react-native` | `App.tsx` (PostHogProvider) |

---

## 11. Environment Variables for App

Create `docevo/.env` (add to `.gitignore`):

```env
SUPABASE_URL=https://ptowydxccxsnlnbawsyy.supabase.co
SUPABASE_ANON_KEY=<from Supabase Dashboard → Settings → API>

CLOUDINARY_CLOUD_NAME=<from Cloudinary Dashboard>
CLOUDINARY_UPLOAD_PRESET=<from Cloudinary Settings>

GOOGLE_WEB_CLIENT_ID=<from Google Cloud Console>
GOOGLE_ANDROID_CLIENT_ID=<from Google Cloud Console>
GOOGLE_IOS_CLIENT_ID=<from Google Cloud Console>

SENTRY_DSN=<from Sentry → Settings → Client Keys>

POSTHOG_API_KEY=<from PostHog → Settings → Project>
POSTHOG_HOST=https://us.posthog.com
```

Access via `expo-constants` or `react-native-dotenv`.

---

## 12. API Endpoints Summary

### REST (auto-generated by PostgREST — no code needed)

```
GET    /rest/v1/documents?order=updated_at.desc          → list docs
POST   /rest/v1/documents                                 → create doc
PATCH  /rest/v1/documents?id=eq.{id}                      → update doc
GET    /rest/v1/templates?source=in.(default-fork,custom) → list templates
GET    /rest/v1/clients?order=name.asc                    → list clients
GET    /rest/v1/folders?parent_id=is.null                 → root folders
GET    /rest/v1/notifications?read=is.false               → unread notifs
```

All REST calls automatically filtered by RLS (tenant_id from JWT).

### Edge Functions (custom logic)

```
POST   /functions/v1/pull-changes            → sync: get changed rows
POST   /functions/v1/push-changes            → sync: push local changes
POST   /functions/v1/claim-doc-number        → get next sequential number
POST   /functions/v1/generate-share-link     → create public share URL
POST   /functions/v1/razorpay-webhook        → payment webhook handler
POST   /functions/v1/send-notification       → multi-channel notification
```

---

## 13. Sprint Roadmap

| Sprint | Duration | Focus | Status |
|---|---|---|---|
| **Sprint 1** | 1-2 days | Cloud setup (Supabase, Cloudinary, Sentry, PostHog, deploy) | **DONE** |
| **Sprint 2** | 3-5 days | Auth flow (Google, Email Magic Link, token storage) | **NEXT** |
| **Sprint 3** | 4-6 days | Sync engine (push/pull, dirty queue, conflict handling) | Pending |
| **Sprint 4** | 5-7 days | Cloud features (numbering, images, share links, payments, team) | Pending |
| **Sprint 5** | 2-3 days | Polish (Sentry/PostHog SDK integration, testing, security review) | Pending |

---

## 14. Cost — $0/month

Every service is on its free tier:

| Service | Free Limit | Our Usage (early) |
|---|---|---|
| Supabase | 500MB DB, 1GB bandwidth, 500K edge fn calls | Well under |
| Cloudinary | 25GB storage, 25GB bandwidth | Well under |
| Sentry | 5,000 events/month | Well under |
| PostHog | 1,000,000 events/month | Well under |
| Resend | 3,000 emails/month | Well under |
| Expo Push | Unlimited | — |
| Razorpay | No platform fee, 2% per txn | — |

**First paid upgrade needed at ~10,000 MAU** (~$50/month for Supabase Pro).
