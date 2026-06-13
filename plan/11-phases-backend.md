# 11 — Backend Phases: Local → Free Cloud → Production

---

## Phase 1 — Local Only (Current)

> No internet required. Everything lives on the user's phone.

### What Powers It

| Layer | Technology | Notes |
|---|---|---|
| **Database** | SQLite (expo-sqlite v16) | On-device, instant, no network |
| **PDF Export** | expo-print + expo-sharing | Generated on device, shared via system share sheet |
| **Auth** | None — default logged in | Phase 1 is single-user, no accounts |
| **Storage** | Device filesystem | No cloud uploads |
| **Sync** | None | One phone, one business |
| **Backend** | None | Zero servers, zero cost |

### What Works in Phase 1
- Create / edit / delete documents
- Folder management
- Template library (default + custom)
- PDF export and share via WhatsApp / email
- Full offline — works with no internet forever
- All 30+ screens functional

### What Does NOT Work in Phase 1
- Logging in from a second device
- Team members
- Share-as-link (client opens in browser)
- Cloud backup
- Payments / subscriptions

### Cost
```
$0/month — forever
```

---

## Phase 2 — Free Cloud Backend

> Same app, now with an account, sync, and cloud features. Still $0/month.

### Stack

| Layer | Service | Free Tier | Why |
|---|---|---|---|
| **Database** | Supabase Postgres | 500MB, 1GB bandwidth | Relational, RLS, same schema as SQLite |
| **Auth** | Supabase Auth | Unlimited MAU | Google + Apple + Email Magic Link — all free |
| **Image Storage** | Cloudinary | 25GB storage, 25GB bandwidth, 25K transforms/month | Logos, thumbnails, avatars with on-the-fly resize |
| **PDF Export** | On-device only | Free forever | expo-print + expo-sharing, no remote storage |
| **API** | Supabase PostgREST | Unlimited requests | Auto-generated REST from Postgres schema |
| **Edge Functions** | Supabase Edge Functions (Deno) | 500K invocations/month | Document numbering, webhooks, share-link renderer |
| **Realtime** | Supabase Realtime | 200 concurrent connections | Team collaboration — see edits live |
| **Email** | Resend | 3,000 emails/month | Magic links, share notifications, receipts |
| **Push Notifications** | Expo Push (EAS) | Free | In-app notifications |
| **Payments** | Razorpay | No platform fee, 2% per txn | Indian market standard |
| **Monitoring** | Sentry + PostHog | 5K errors/month + 1M events/month | Errors + analytics |

### Auth Strategy

All methods free, unlimited.

| Priority | Method | Cost |
|---|---|---|
| **Primary** | Google Sign-In | $0 — unlimited forever |
| **iOS required** | Apple Sign-In | $0 — unlimited forever |
| **Fallback** | Email Magic Link (Resend) | $0 — 3,000/month free |

No phone OTP — SMS costs money. Google Sign-In covers 99% of Indian Android users for free.

### Sync Engine

```
Phone (SQLite)  ◄──────────────────►  Supabase Postgres
                    cursor-pull
                    dirty-queue-push
                    last-write-wins
                    conflict-copy for documents
```

- **Pull** — fetch all rows updated since last sync cursor
- **Push** — send dirty queue (changed rows) to server
- **Conflict rule** — last `updated_at` wins, except `sections_json` → conflict-copy (never auto-merge)
- **Sync interval** — every 30s when online, full push on app foreground

### Edge Functions Needed

| Function | Does What |
|---|---|
| `claim-doc-number` | Atomic invoice/quote numbering — prevents duplicates across team |
| `razorpay-webhook` | Receives payment confirmation, upgrades tenant plan |
| `share-link-renderer` | Serves shared document as HTML to client's browser |
| `push-changes` | Receives dirty queue from app, writes to Postgres |
| `pull-changes` | Returns rows updated since cursor to app |
| `send-notification` | Triggers push + email on share / team invite |

### New Features Unlocked in Phase 2
- Sign in / sign out
- Same account on multiple devices (auto-sync)
- Team members (invite by email)
- Share document as a link — client opens in browser, no app needed
- Cloud backup — never lose data
- Subscription billing (Razorpay)
- Push notifications
- Business logo upload (Cloudinary)

### Cost
```
$0/month — until ~10,000 MAU
```

---

## Phase 3 — Production Grade Backend

> Built for heavy load. Every component independently scalable. No single point of failure.

### When to Move to Phase 3
- 10,000+ MAU
- Supabase free tier limits hit (500MB DB, 500K function invocations)
- Need 99.9% uptime SLA
- Enterprise clients requiring data residency

### Stack Upgrade

| Layer | Phase 2 (Free) | Phase 3 (Production) | Why Upgrade |
|---|---|---|---|
| **Database** | Supabase Postgres (shared) | Supabase Pro ($25/mo) or Neon (serverless Postgres) | Dedicated compute, 8GB DB, PITR backups |
| **Auth** | Supabase Auth | Supabase Auth (same — scales to millions) | No change needed |
| **Image Storage** | Cloudinary free | Cloudinary paid ($89/mo) or Cloudflare Images ($5/100K) | More storage, more transforms |
| **API** | PostgREST auto-API | PostgREST + custom Hono/Node.js service for complex logic | Fine-grained control, custom middleware |
| **Edge Functions** | Supabase Edge Functions | Supabase Edge Functions + Inngest (background jobs) | Scheduled jobs, retries, observability |
| **CDN / WAF** | None | Cloudflare (free WAF + DDoS + rate limiting) | Security, global delivery |
| **Cache** | None | Upstash Redis (10K commands/day free, then $0.20/100K) | Rate limiting, sync cursors, session cache |
| **Search** | Postgres FTS | Meilisearch (self-hosted on Fly.io ~$3/mo) | Typo-tolerant document + client search |
| **Background Jobs** | pg_cron | Inngest (100K runs/month free) | Trial expiry, reminders, report generation |
| **Monitoring** | Sentry free | Sentry Team ($26/mo) + PostHog Cloud | Full error tracking, session replay, funnels |
| **CI/CD** | GitHub Actions free | GitHub Actions + EAS Build + EAS Submit | Automated builds, OTA updates, store deploys |

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│  Expo App (iOS / Android / Web)                         │
│  SQLite local-first + background sync                   │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS
┌────────────────────────▼────────────────────────────────┐
│  Cloudflare                                             │
│  CDN + WAF + DDoS protection + rate limiting            │
└────────────────────────┬────────────────────────────────┘
                         │
          ┌──────────────┴──────────────┐
          │                             │
┌─────────▼──────────┐      ┌──────────▼──────────────┐
│  Supabase           │      │  Custom Services         │
│  Postgres (RLS)     │      │  (Node.js / Hono)        │
│  Auth               │      │  Share-link renderer     │
│  Edge Functions     │      │  PDF generation          │
│  Realtime           │      │  WhatsApp API            │
│  PostgREST API      │      │  E-sign flow             │
└─────────┬──────────┘      └──────────┬──────────────┘
          │                             │
┌─────────▼─────────────────────────────▼──────────────┐
│  Data Layer                                           │
│  Postgres (primary)  +  Upstash Redis (cache)        │
│  Cloudinary (images) +  Inngest (jobs)               │
└───────────────────────────────────────────────────────┘
```

### Phase 3 Features Unlocked
- Share-as-link with hosted web renderer
- E-signatures on shared documents
- WhatsApp Business API (automated delivery + read receipts)
- AI template suggestions (pgvector + embeddings)
- Web app (same Supabase backend, React frontend on Vercel)
- White-label (custom domain per tenant via Cloudflare Workers)
- Audit log (every action recorded)
- Advanced analytics dashboard
- Multi-language support

### Cost Projection

| MAU | Monthly Cost | Bottleneck |
|---|---|---|
| 0 – 10K | **$0** | Supabase free + Cloudinary free |
| 10K – 50K | **$50 – $100** | Supabase Pro $25 + Resend $20 + Sentry $26 |
| 50K – 200K | **$200 – $500** | Dedicated DB compute + Cloudinary paid + Redis |
| 200K+ | **$500+** | Self-hosted Postgres on Neon/RDS + custom API on Fly.io |

---

## Migration Path: Phase 1 → 2 → 3

```
PHASE 1                    PHASE 2                    PHASE 3
───────                    ───────                    ───────
SQLite only           →    SQLite + Supabase Postgres →  Dedicated Postgres
No auth               →    Google + Apple + Email     →  Same (scales fine)
No sync               →    Cursor-pull / dirty-queue  →  Same + conflict resolution UI
On-device PDF         →    On-device PDF (unchanged)  →  Server PDF for share links
No images             →    Cloudinary free            →  Cloudinary paid / R2
No backend            →    Supabase free tier         →  Supabase Pro + custom services
$0/month              →    $0/month                   →  $50–500/month
```

### "Link Local to Cloud" — Phase 1 → Phase 2 Migration

When a Phase 1 user signs up for the first time:

```typescript
async function linkLocalToCloud(tenantId: string) {
  // 1. Re-tag all local rows with the real tenant UUID
  await db.execAsync(`UPDATE documents SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);
  await db.execAsync(`UPDATE templates SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);
  await db.execAsync(`UPDATE folders   SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);

  // 2. Push everything up to Supabase
  const docs = await db.getAllAsync('SELECT * FROM documents');
  await supabase.from('documents').upsert(docs);
  // ... repeat for all tables

  // 3. Mark sync cursor
  await AsyncStorage.setItem('sync_cursor', new Date().toISOString());
}
```

No data is lost. Local-first data seamlessly becomes cloud data on first sign-in.

---

## Summary

| | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| **Where data lives** | Phone only | Phone + Supabase | Phone + Supabase Pro |
| **Auth** | None (default logged in) | Google / Apple / Email | Same |
| **Sync** | None | Cursor-pull + dirty-queue | Same + better conflict UI |
| **Images** | None | Cloudinary (free 25GB) | Cloudinary paid |
| **PDFs** | On-device | On-device | On-device + server for share links |
| **Backend** | None | Supabase free tier | Supabase Pro + custom services |
| **Team** | No | Yes (Phase 2) | Yes + roles + audit log |
| **Share links** | No | Basic (Edge Function) | Full (hosted renderer + e-sign) |
| **Cost** | $0 | $0 | $50–500/month |
| **When** | Now (MVP) | After MVP ships | After 10K+ MAU |
