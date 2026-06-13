# Edge Functions (Supabase Deno)

Supabase Edge Functions run on Deno Deploy. Each function is a directory with an `index.ts` entry point.

## Functions

| Function | Trigger | Auth | Purpose |
|---|---|---|---|
| `pull-changes` | Client sync (every 30s) | JWT | Return rows updated since cursor for tenant |
| `push-changes` | Client sync (dirty queue) | JWT | Apply client changes to Postgres |
| `claim-doc-number` | Document creation | JWT | Atomic number claim (e.g. INV-2026-007) |
| `generate-share-link` | User action | JWT | Create public share URL for a document |
| `razorpay-webhook` | Razorpay callback | Signature | Handle payment events, update tenant plan |
| `send-notification` | Internal (service-to-service) | API Key | Push via in-app + Expo Push + Resend email |

## Structure

```
edge-functions/
├── _shared/
│   ├── auth.ts           ← JWT validation + tenant lookup
│   ├── cors.ts           ← CORS headers + OPTIONS handler
│   ├── response.ts       ← JSON response helpers
│   └── supabase.ts       ← Supabase client factories
├── pull-changes/
│   └── index.ts
├── push-changes/
│   └── index.ts
├── claim-doc-number/
│   └── index.ts
├── generate-share-link/
│   └── index.ts
├── razorpay-webhook/
│   └── index.ts
├── send-notification/
│   └── index.ts
└── deploy.sh             ← One-command remote deploy script
```

## Quick Deploy (Recommended)

### Prerequisites

```bash
# 1. Install Supabase CLI
npm install -g supabase

# 2. Login
supabase login
```

### Deploy all functions

```bash
cd backend/phase2/edge-functions
./deploy.sh
```

The script will prompt for your project ref and handle everything.

### Deploy with options

```bash
# Non-interactive (pass project ref directly)
./deploy.sh --ref ptowydxccxsnlnbawsyy

# Deploy + set secrets interactively
./deploy.sh --ref ptowydxccxsnlnbawsyy --secrets

# Deploy only specific functions
./deploy.sh --ref ptowydxccxsnlnbawsyy --only pull-changes,push-changes

# Deploy a single function
./deploy.sh --ref ptowydxccxsnlnbawsyy --only claim-doc-number
```

### What the script does

1. Checks Supabase CLI is installed and logged in
2. Creates `supabase/functions/` directory at project root (if missing)
3. Symlinks each edge function into the expected location
4. Deploys each function with correct JWT settings:
   - **JWT verified:** `pull-changes`, `push-changes`, `claim-doc-number`, `generate-share-link`
   - **No JWT:** `razorpay-webhook` (uses webhook signature), `send-notification` (uses API key)
5. Optionally sets edge function secrets

## Manual Deploy

If you prefer to deploy manually without the script:

```bash
# From project root
supabase init  # only first time
supabase link --project-ref <your-ref>

# Deploy each function
supabase functions deploy pull-changes --project-ref <ref>
supabase functions deploy push-changes --project-ref <ref>
supabase functions deploy claim-doc-number --project-ref <ref>
supabase functions deploy generate-share-link --project-ref <ref>
supabase functions deploy razorpay-webhook --project-ref <ref> --no-verify-jwt
supabase functions deploy send-notification --project-ref <ref> --no-verify-jwt
```

## Environment Variables / Secrets

Set these via `./deploy.sh --secrets` or manually in Supabase Dashboard → Edge Functions → Secrets:

```
# Auto-set by Supabase (no action needed)
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

# Razorpay (from Razorpay Dashboard → Webhooks)
RAZORPAY_WEBHOOK_SECRET
RAZORPAY_PLAN_STARTER        # plan ID for starter tier
RAZORPAY_PLAN_PRO            # plan ID for pro tier
RAZORPAY_PLAN_BUSINESS       # plan ID for business tier

# Email (from resend.com)
RESEND_API_KEY

# Service-to-service auth (generate any random string)
SERVICE_API_KEY

# Share links (optional, custom domain)
PUBLIC_SHARE_URL              # e.g. https://share.docevo.app
```

To set secrets via CLI:

```bash
supabase secrets set \
  RAZORPAY_WEBHOOK_SECRET=whsec_xxx \
  RESEND_API_KEY=re_xxx \
  SERVICE_API_KEY=$(openssl rand -hex 32) \
  --project-ref <ref>
```

## Local Development

```bash
# Start local Supabase
supabase start

# Serve functions locally
supabase functions serve

# Test a function
curl -X POST http://localhost:54321/functions/v1/claim-doc-number \
  -H "Authorization: Bearer <jwt>" \
  -H "Content-Type: application/json" \
  -d '{"doc_type": "invoice"}'
```

## Sync Flow

```
App (SQLite)                    Edge Functions                  Postgres
────────────                    ──────────────                  ────────
User edits doc         →        push-changes
                                  validates JWT
                                  upserts rows (last-write-wins)
                                  detects conflicts (documents)  →  writes to DB
                                  returns { applied, conflicts }

Every 30s / on open    →        pull-changes
                                  validates JWT
                                  queries all synced tables
                                  WHERE updated_at > cursor      ←  reads from DB
                                  returns { changes, timestamp }

Create new doc         →        claim-doc-number
                                  calls claim_doc_number()       →  atomic increment
                                  returns "INV-2026-007"
```
