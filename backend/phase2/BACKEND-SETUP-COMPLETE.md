# Backend Setup — Complete Guide

Everything done during Phase 2 Sprint 1 (Jun 12–13, 2026).
This document records every step, credential, and decision made during backend setup.

---

## 1. Supabase Project

**What:** Created the cloud database + auth + edge functions host.

**Steps we followed:**
1. Went to [supabase.com/dashboard](https://supabase.com/dashboard) → "New Project"
2. Project name: `docevoapp-source's Project`
3. Region: **ap-south-1 (Mumbai)** — closest to India users
4. Generated a database password
5. Waited ~2 minutes for project to provision

**Result:**
- Project ref: `ptowydxccxsnlnbawsyy`
- API URL: `https://ptowydxccxsnlnbawsyy.supabase.co`
- Dashboard: `https://supabase.com/dashboard/project/ptowydxccxsnlnbawsyy`

---

## 2. Database Schema (16 Tables)

**What:** Created all database tables, RLS policies, triggers, indexes, and functions.

**Steps we followed:**
1. Opened Supabase Dashboard → **SQL Editor**
2. Pasted the entire contents of `schema/99-full-schema.sql`
3. Clicked **Run**
4. Fixed dependency ordering errors (tables must exist before functions/policies that reference them)

**What the schema creates:**

| # | Table | Purpose |
|---|---|---|
| 1 | `tenants` | One per business (name, branding, subscription) |
| 2 | `users` | Auth profiles (auto-created on sign-in via trigger) |
| 3 | `industry_packs` | 6 industry categories (Photography, Catering, etc.) |
| 4 | `template_definitions` | Master template blueprints per pack (42 total) |
| 5 | `tenant_members` | Team roles (owner/member) + invite tracking |
| 6 | `clients` | Client address book with lifetime value |
| 7 | `folders` | Self-referencing folder hierarchy |
| 8 | `templates` | Working templates (forked from packs + custom) |
| 9 | `documents` | The main content — self-contained with theme snapshot |
| 10 | `number_sequences` | Auto-numbering per doc type (INV-2026-007) |
| 11 | `exported_files` | PDF export history |
| 12 | `term_sets` | Reusable Terms & Conditions banks |
| 13 | `notifications` | In-app notification system |
| 14 | `share_links` | Public document links (192-bit tokens) |
| 15 | `activity_log` | Audit trail for document timeline |
| 16 | `sync_cursors` | Per-device sync tracking |

**Also created:**
- 33 indexes (tenant scope, search, sync cursors)
- 19 RLS policies (every table locked by tenant_id)
- 7 functions (get_tenant_id, set_updated_at, soft_delete, handle_new_user, claim_doc_number, fork_pack_templates, email verification trigger)
- Triggers on every table with `updated_at` column

**Errors we hit and fixed:**
1. `relation "public.users" does not exist` — `get_tenant_id()` was defined before the users table. Fixed by moving it after users table.
2. `relation "public.tenants" does not exist` — `ALTER TABLE tenants` in industry_packs section ran before tenants existed. Fixed by rewriting the entire file with correct dependency order.
3. `column "updated_at" does not exist` — notifications table was missing `updated_at` column but had an index referencing it. Fixed by adding the column + trigger.

**File:** `backend/phase2/schema/99-full-schema.sql`

---

## 3. Seed Data (80+ Rows)

**What:** Loaded sample data for development and testing.

**Steps we followed:**
1. Opened Supabase Dashboard → **SQL Editor**
2. Pasted the entire contents of `seed/99-seed-all.sql`
3. Clicked **Run**
4. Fixed multiple errors in the seed file

**What the seed creates:**
- 6 industry packs (Photography, Catering, Decoration, Wedding Planning, Makeup/Mehendi, DJ/Entertainment)
- 42 template definitions (7 per pack: Invoice, Quotation, Contract, Receipt, Booking Form, Event Schedule, Checklist)
- 1 sample tenant: **Sharma Photography, Mumbai**
- 1 user: **Ravi Sharma** (owner) with email `ravi@sharmastudios.in`
- 5 sample clients (Priya & Arjun Patel, Neha & Vikram Singh, etc.)
- 3 folders (Weddings 2026, Corporate Events, Personal Events)
- 7 number sequences (one per doc type)
- 2 term sets (Standard Photography Terms, Wedding Package Terms)
- 7 forked templates (from fork_pack_templates function)
- 5 sample documents (various statuses: draft, final, shared)
- 5 activity log entries

**Errors we hit and fixed:**
1. `column "role" of relation "users" does not exist` — Seed tried to insert `role` into users but role lives in `tenant_members` table. Removed `role` from users INSERT.
2. `insert or update violates foreign key constraint "users_id_fkey"` — Users table has FK to `auth.users`. Fixed by inserting into `auth.users` first with `crypt()` password, then UPDATE `public.users`.
3. `permission denied: system trigger` — Tried `DISABLE TRIGGER ALL` but Supabase blocks it. Switched to the `auth.users INSERT` approach above.
4. `column "document_id" of relation "activity_log" does not exist` — Seed used old column names. Changed to `entity_type, entity_id, action, metadata_json`.

**Seed user login (for testing):**
- Email: `ravi@sharmastudios.in`
- Password: `SeedPassword123!`

**File:** `backend/phase2/seed/99-seed-all.sql`

---

## 4. Google OAuth (3 Client IDs)

**What:** Created OAuth credentials for Google Sign-In on Web, Android, and iOS.

**Steps we followed:**

### Step 1: Google Cloud Console setup
1. Went to [console.cloud.google.com](https://console.cloud.google.com)
2. Created project named **docevo**
3. Went to **APIs & Services → OAuth consent screen**
4. Selected **External** user type
5. Filled in app name, support email, developer contact
6. Published the app

### Step 2: Web Client ID (for Supabase)
1. Went to **APIs & Services → Credentials → Create Credentials → OAuth Client ID**
2. Application type: **Web application**
3. Name: `Docevo Web`
4. Added authorized redirect URI: `https://ptowydxccxsnlnbawsyy.supabase.co/auth/v1/callback`
5. Clicked Create

**Result:**
- Client ID: `<REDACTED — see Google Cloud Console>`
- Client Secret: `<REDACTED — see Google Cloud Console>`

### Step 3: Android Client ID
1. **Credentials → Create Credentials → OAuth Client ID**
2. Application type: **Android**
3. Package name: `com.anonymous.docevo`
4. SHA-1 fingerprint: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
   - Found via: `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android`

**Result:**
- Client ID: `<REDACTED — see Google Cloud Console>`

### Step 4: iOS Client ID
1. **Credentials → Create Credentials → OAuth Client ID**
2. Application type: **iOS**
3. Bundle ID: `com.docevo.app`

**Result:**
- Client ID: `<REDACTED — see Google Cloud Console>`
- Reversed Client ID: `<REDACTED — see Google Cloud Console>`

### Step 5: Added to Supabase
1. Supabase Dashboard → **Authentication → Providers → Google**
2. Toggled **Enable Sign in with Google**
3. Pasted Web Client ID + Client Secret
4. Saved

**Credential files saved to:**
- `backend/phase2/credentials/google-oauth/web-client.json`
- `backend/phase2/credentials/google-oauth/android-client.json`
- `backend/phase2/credentials/google-oauth/ios-client.plist`

---

## 5. Email Magic Link

**What:** Enabled passwordless email sign-in via magic links.

**Steps we followed:**
1. Supabase Dashboard → **Authentication → Providers → Email**
2. Verified **Enable Email provider** is ON
3. Verified **Enable Email Confirmations** is ON
4. Magic link is enabled by default — users enter email, get a link, click to sign in

No external configuration needed — Supabase handles email sending with its built-in SMTP.

---

## 6. Cloudinary (Image Hosting)

**What:** Set up cloud image storage for logos, avatars, and document previews.

**Steps we followed:**
1. Went to [cloudinary.com](https://cloudinary.com) → signed up
2. Got Cloud Name from dashboard: `dqehxslde`
3. Created unsigned upload preset:
   - **Settings → Upload → Upload Presets → Add Upload Preset**
   - Preset name: `docevo_unsigned`
   - Signing mode: **Unsigned** (allows direct upload from app without server)
   - Folder: `docevo` (base folder for all uploads)
   - Saved

**Folder structure:**
```
docevo/                          ← base folder (set in upload preset)
├── {tenant_id}/
│   ├── logo/
│   │   └── business-logo.png    ← one per business
│   ├── avatars/
│   │   └── {user_id}.jpg        ← one per team member
│   ├── templates/
│   │   └── {template_id}.jpg    ← auto-generated preview
│   └── documents/
│       └── {doc_id}.jpg         ← document preview (Phase 3)
```

Folders are auto-created on first upload — no manual folder creation needed.

**Upload URL pattern:**
```
https://res.cloudinary.com/dqehxslde/image/upload/docevo/{tenant_id}/logo/business-logo.png
```

**Upload API endpoint:**
```
POST https://api.cloudinary.com/v1_1/dqehxslde/image/upload
Body: { file: <image>, upload_preset: "docevo_unsigned", folder: "docevo/{tenant_id}/logo" }
```

---

## 7. Sentry (Error Monitoring)

**What:** Set up crash and error monitoring for the React Native app.

**Steps we followed:**
1. Went to [sentry.io](https://sentry.io) → signed up
2. Created organization
3. Selected platform: **React Native**
4. Project created automatically
5. Got DSN from **Settings → Projects → docevo → Client Keys (DSN)**

**Result:**
- DSN: `https://c97e633df05c2adec927abaa951e8de2@o4511557216698368.ingest.us.sentry.io/4511557495095296`
- Saved to `.env` as `SENTRY_DSN`

**Will be integrated in Sprint 5** using `sentry-expo` package.

---

## 8. PostHog (Product Analytics)

**What:** Set up product analytics to understand user behavior.

**Steps we followed:**
1. Went to [posthog.com](https://posthog.com) → signed up
2. Selected "Understand how users behave" during onboarding
3. Skipped data source connection (we'll use the React Native SDK)
4. Got API key from **Settings → Project → General → Project token & ID**

**Result:**
- Project ID: `468680`
- Region: **US Cloud**
- API Key: `phc_r6VY3rFL6PYgk14RzHJCoYdnDHsS22qvRC4MDKRnD9oR`
- Host: `https://us.posthog.com`
- Saved to `.env` as `POSTHOG_API_KEY` and `POSTHOG_HOST`

**Will be integrated in Sprint 5** using `posthog-react-native` package.

---

## 9. Edge Functions (6 Functions Deployed)

**What:** Deployed serverless functions to Supabase for sync, numbering, sharing, payments, and notifications.

**Steps we followed:**
1. Supabase CLI was already installed: `npm install -g supabase`
2. Already logged in: `supabase login`
3. Ran deploy script: `cd backend/phase2/edge-functions && ./deploy.sh --ref ptowydxccxsnlnbawsyy`
4. All 6 functions deployed successfully

**Functions deployed:**

| Function | Auth | What it does |
|---|---|---|
| `pull-changes` | JWT | Sync: returns rows updated since last cursor |
| `push-changes` | JWT | Sync: applies client changes with conflict detection |
| `claim-doc-number` | JWT | Atomic document numbering (e.g., INV-2026-007) |
| `generate-share-link` | JWT | Creates public share URL for documents |
| `razorpay-webhook` | Webhook signature | Handles payment events from Razorpay |
| `send-notification` | API key | Sends in-app + push + email notifications |

**Live URLs:**
```
https://ptowydxccxsnlnbawsyy.supabase.co/functions/v1/pull-changes
https://ptowydxccxsnlnbawsyy.supabase.co/functions/v1/push-changes
https://ptowydxccxsnlnbawsyy.supabase.co/functions/v1/claim-doc-number
https://ptowydxccxsnlnbawsyy.supabase.co/functions/v1/generate-share-link
https://ptowydxccxsnlnbawsyy.supabase.co/functions/v1/razorpay-webhook
https://ptowydxccxsnlnbawsyy.supabase.co/functions/v1/send-notification
```

**Re-deploy command:**
```bash
cd backend/phase2/edge-functions && ./deploy.sh --ref ptowydxccxsnlnbawsyy
```

---

## 10. Razorpay (Skipped — Sprint 4)

**What:** Payment gateway for subscriptions. Test API key obtained, full setup deferred.

**Steps we followed:**
1. Went to [dashboard.razorpay.com](https://dashboard.razorpay.com) → signed up
2. Stayed in **Test Mode** (no KYC needed)
3. Got test API keys from **Settings → API Keys**

**Result:**
- Test Key: `rzp_test_T0yahDHe2Yvx4z`
- Test Secret: `E9nQfNwNEBRLbni9cAgqNLmg`

**Still pending (Sprint 4):**
- Webhook secret (set up webhook URL pointing to our edge function)
- Plan IDs (create Starter, Pro, Business subscription plans)
- KYC (needed for live/production mode only)

---

## 11. Apple Sign-In (Skipped — Sprint 4)

**Why skipped:** Requires Apple Developer account ($99/year). Will set up when preparing for App Store submission.

---

## All Credentials

All credentials are stored in `backend/phase2/edge-functions/.env` (gitignored).

| Key | Value | Source |
|---|---|---|
| `SERVICE_API_KEY` | `047ea6da...` | Generated random string |
| `RESEND_API_KEY` | `re_beHLZ62f_...` | resend.com |
| `RAZORPAY_TEST_API_KEY` | `rzp_test_T0ya...` | Razorpay dashboard |
| `RAZORPAY_TEST_SECRET` | `E9nQfNwN...` | Razorpay dashboard |
| `CLOUDINARY_CLOUD_NAME` | `dqehxslde` | Cloudinary dashboard |
| `CLOUDINARY_UPLOAD_PRESET` | `docevo_unsigned` | Created in Cloudinary settings |
| `SENTRY_DSN` | `https://c97e633d...` | Sentry → Settings → Client Keys |
| `POSTHOG_API_KEY` | `phc_r6VY3rFL6...` | PostHog → Settings → Project |
| `POSTHOG_HOST` | `https://us.posthog.com` | PostHog region |
| `GOOGLE_WEB_CLIENT_ID` | `<REDACTED>` | Google Cloud Console |
| `GOOGLE_WEB_CLIENT_SECRET` | `<REDACTED>` | Google Cloud Console |
| `GOOGLE_ANDROID_CLIENT_ID` | `<REDACTED>` | Google Cloud Console |
| `GOOGLE_IOS_CLIENT_ID` | `<REDACTED>` | Google Cloud Console |

**Credential files:**
- `backend/phase2/credentials/google-oauth/web-client.json`
- `backend/phase2/credentials/google-oauth/android-client.json`
- `backend/phase2/credentials/google-oauth/ios-client.plist`

> Both `.env` and `credentials/` are in `.gitignore` — never committed to git.

---

## What's Next — Sprint 2: Auth Flow

The next step is wiring these cloud services into the Expo app:
1. Install Supabase + auth packages
2. Create Supabase client (`src/services/supabase.ts`)
3. Upgrade mock AuthContext to real Supabase Auth
4. Build Google Sign-In, Email Magic Link flows
5. Test end-to-end: sign in → profile created → dashboard

See `REMAINING-TASKS.md` for the full Sprint 2–5 checklist.
