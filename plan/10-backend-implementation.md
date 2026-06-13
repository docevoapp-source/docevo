# 10 — Backend Implementation Plan

> Future-proof backend architecture for Docevo, covering both a **free-tier implementation** (zero cost to start, scales to ~50K MAU) and a **best-in-class production stack** for long-term growth.

---

## 1. Architecture Principles

| Principle | Rationale |
|---|---|
| **Local-first, sync-second** | Phase 1 works fully offline with SQLite. Backend augments, never replaces. |
| **Multi-tenant by default** | Every row carries `tenant_id`. RLS enforced at the database layer, not the app. |
| **Soft-delete everywhere** | `deleted_at` column on all tables. Sync needs tombstones. |
| **Stateless API layer** | JWT auth. Any server instance can handle any request. Horizontal scaling from day one. |
| **Event-driven side effects** | PDF generation, notifications, webhooks are async. Never block the request path. |

---

## 2. Recommended Stack — Free Implementation (Zero-Cost Start)

This stack has **no monthly cost** until you exceed generous free tiers. Every service below has a free plan that covers early-stage usage (up to ~10K MAU, ~1GB storage, ~500K function invocations/month).

### 2A. Option A — Supabase (Recommended for Docevo)

> Best fit because the existing plan already designs around Supabase primitives (RLS, storage buckets, edge functions). Minimizes re-architecture.

| Layer | Service | Free Tier |
|---|---|---|
| **Database** | Supabase Postgres | 500MB DB, 1GB bandwidth, 2 projects |
| **Auth** | Supabase Auth (Google + Apple + Email Magic Link) | Unlimited MAU, all free, JWT |
| **Image Storage** | Cloudinary | 25GB storage, 25GB bandwidth, 25K transforms/month (logos, thumbs, avatars) |
| **API** | Supabase auto-generated REST (PostgREST) + RPC | Unlimited requests |
| **Edge Functions** | Supabase Edge Functions (Deno) | 500K invocations/month |
| **Realtime** | Supabase Realtime (Postgres CDC) | 200 concurrent connections |
| **Hosting (web)** | Vercel / Cloudflare Pages | Unlimited static, 100GB bandwidth |
| **Push Notifications** | Expo Push (EAS) | Free for Expo apps |
| **Payments** | Razorpay | No platform fee, 2% per txn |
| **Email (transactional)** | Resend | 3,000 emails/month free |
| **Monitoring** | Sentry | 5K events/month free |

**Total monthly cost: $0** (until you outgrow free tiers)

#### Supabase Schema (extends Phase 1 SQLite)

```sql
-- RLS policy pattern (applied to every table)
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON documents
  USING (tenant_id = auth.jwt() ->> 'tenant_id')
  WITH CHECK (tenant_id = auth.jwt() ->> 'tenant_id');

-- Phase 2 additions
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE tenant_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  user_id UUID REFERENCES users(id) NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  invited_at TIMESTAMPTZ DEFAULT now(),
  joined_at TIMESTAMPTZ,
  UNIQUE (tenant_id, user_id)
);

CREATE TABLE share_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  document_id UUID REFERENCES documents(id) NOT NULL,
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex'),
  expires_at TIMESTAMPTZ,
  password_hash TEXT,
  view_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  city TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

#### Sync Engine Design

```
┌──────────────┐         ┌──────────────────┐
│  Expo App    │         │   Supabase       │
│  (SQLite)    │◄───────►│   (Postgres)     │
│              │  sync   │                  │
│  dirty queue │────────►│  RPC: push_changes()
│  cursor pull │◄────────│  RPC: pull_changes()
└──────────────┘         └──────────────────┘

Strategy: cursor-based pull + dirty-queue push
Conflict rule: last-write-wins (updated_at)
Exception: documents.sections_json → conflict-copy (never auto-merge)
```

**Pull** (client → server):
```typescript
// Edge function: pull_changes
const { data } = await supabase.rpc('pull_changes', {
  last_pulled_at: cursor,    // ISO timestamp
  tables: ['documents', 'templates', 'folders', ...]
});
// Returns all rows WHERE updated_at > cursor AND tenant_id = jwt.tenant_id
```

**Push** (client → server):
```typescript
// Edge function: push_changes
const { data } = await supabase.rpc('push_changes', {
  changes: dirtyQueue  // Array of { table, id, data, deleted_at? }
});
// Server applies with last-write-wins, returns conflicts
```

#### Edge Functions Needed

| Function | Purpose | Trigger |
|---|---|---|
| `push-changes` | Receive dirty queue from client, apply to Postgres | Client sync |
| `pull-changes` | Return rows updated since cursor | Client sync |
| `claim-doc-number` | Atomic `SELECT FOR UPDATE` on number_sequences | Document creation |
| `generate-share-link` | Create share_links row, return public URL | User action |
| `razorpay-webhook` | Handle payment confirmations, update tenant plan | Razorpay callback |
| `send-notification` | Dispatch push via Expo, email via Resend | DB trigger / event |

#### Cloudinary — Image & Media Pipeline

Cloudinary handles all image assets. Supabase Storage handles non-media files (PDFs, exports).

| Asset | Cloudinary Folder | Transformations Used |
|---|---|---|
| Business logos | `docevo/{tenant_id}/logos/` | Auto-crop, resize to 200x200, WebP/AVIF format |
| Template thumbnails | `docevo/{tenant_id}/thumbs/` | Auto-generate 300x400 preview, lazy-loaded |
| Document previews | `docevo/{tenant_id}/previews/` | First-page snapshot for share-link cards |
| User avatars | `docevo/{tenant_id}/avatars/` | Face-crop, circle, 96x96 |

**Why Cloudinary over Supabase Storage for images:**
- **On-the-fly transforms via URL** — no server-side image processing needed. Just append `/w_200,h_200,c_fill,f_auto/` to the URL
- **25GB free storage + 25GB bandwidth** vs Supabase's 1GB/2GB
- **Auto-format** (WebP on Chrome, AVIF on Safari) — smaller payloads, faster loads
- **Upload widget** — drop-in React Native SDK (`cloudinary-react-native`)

**Integration pattern:**
```typescript
// Upload logo from Expo ImagePicker
import { Cloudinary } from '@cloudinary/url-gen';

const cld = new Cloudinary({ cloud: { cloudName: 'docevo' } });

const uploadImage = async (uri: string, folder: string) => {
  const formData = new FormData();
  formData.append('file', { uri, type: 'image/jpeg', name: 'upload.jpg' } as any);
  formData.append('upload_preset', 'docevo_unsigned');  // configured in Cloudinary dashboard
  formData.append('folder', `docevo/${tenantId}/${folder}`);

  const res = await fetch(`https://api.cloudinary.com/v1_1/docevo/image/upload`, {
    method: 'POST',
    body: formData,
  });
  return (await res.json()).secure_url;
};

// Display with transformations (no server needed)
const logoUrl = cld.image(`docevo/${tenantId}/logos/main`)
  .resize(fill().width(200).height(200))
  .format(auto())
  .toURL();
// → https://res.cloudinary.com/docevo/image/upload/w_200,h_200,c_fill,f_auto/docevo/tenant123/logos/main
```

**Storage strategy:** Images only on Cloudinary. PDFs generated and shared on-device via `expo-print` + `expo-sharing` (no remote PDF storage). Template JSON lives in Postgres as part of the data model.

---

### 2B. Option B — Firebase (Alternative Free Stack)

| Layer | Service | Free Tier |
|---|---|---|
| **Database** | Cloud Firestore | 1GB storage, 50K reads/day, 20K writes/day |
| **Auth** | Firebase Auth | 10K MAU free (phone OTP: 10K verifications/month) |
| **File Storage** | Cloud Storage | 5GB storage, 1GB/day download |
| **Functions** | Cloud Functions v2 | 2M invocations/month |
| **Hosting** | Firebase Hosting | 10GB storage, 360MB/day transfer |

**Pros:** More generous storage free tier, better offline SDK, mature ecosystem.
**Cons:** NoSQL (Firestore) requires denormalization — poor fit for Docevo's relational data model (folders → documents → templates). No built-in RLS. Vendor lock-in heavier than Postgres.

**Verdict:** Supabase is the better fit for Docevo's relational, multi-tenant data model.

---

## 3. Best-in-Class Production Stack (Future-Proof)

For when Docevo scales past free tiers or needs enterprise features. Every component is independently replaceable.

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                       │
│  Expo (iOS/Android/Web) + SQLite (local-first)          │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS / WSS
┌────────────────────────▼────────────────────────────────┐
│                      API GATEWAY                        │
│  Cloudflare (CDN + WAF + rate limiting + DDoS)          │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                    APPLICATION LAYER                     │
│                                                         │
│  Option A: Supabase (managed)                           │
│    PostgREST auto-API + Edge Functions (Deno)           │
│    Best for: teams ≤ 5 engineers, rapid iteration       │
│                                                         │
│  Option B: Self-hosted API (Node.js / Hono)             │
│    Deploy on Railway / Fly.io / AWS ECS                 │
│    Best for: custom logic, complex workflows            │
│                                                         │
│  Option C: Hybrid                                       │
│    Supabase for CRUD + Auth + Storage                   │
│    Separate Node.js service for: PDF gen, billing,      │
│    share-link renderer, WhatsApp API                    │
│    Best for: Docevo's actual needs ← RECOMMENDED        │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                     DATA LAYER                          │
│                                                         │
│  PostgreSQL 16 (Supabase / Neon / RDS)                  │
│    + RLS for multi-tenancy                              │
│    + pg_cron for scheduled jobs                         │
│    + pgvector (future: AI template suggestions)         │
│                                                         │
│  Redis (Upstash — serverless, free 10K cmds/day)        │
│    Rate limiting, session cache, sync cursors           │
│                                                         │
│  Cloudinary (logos, thumbs, avatars)                     │
│    On-the-fly transforms, CDN, 25GB free                │
│    No remote PDF storage — generated on-device          │
└─────────────────────────────────────────────────────────┘
```

### Tech Choices Explained

| Component | Technology | Why |
|---|---|---|
| **Primary DB** | PostgreSQL | Relational model fits perfectly. RLS for tenancy. JSON columns for sections/theme. Mature, portable, no lock-in. |
| **Auth** | Supabase Auth (Google + Apple + Email Magic Link) | All free, unlimited. JWT standard means any backend can validate tokens. |
| **API** | Supabase PostgREST + Edge Functions | Zero boilerplate CRUD. Edge functions for custom logic. Migrate to Hono/Express if you outgrow it. |
| **Image Storage** | Cloudinary | 25GB free. On-the-fly resize/crop/format via URL. No server-side processing. CDN-delivered globally. |
| **PDF Export** | On-device (`expo-print` + `expo-sharing`) | No remote storage needed. User generates and shares directly from their phone. |
| **PDF Generation** | Edge Function with `@react-pdf/renderer` or Puppeteer on a separate service | Same HTML renderer used on client — WYSIWYG guarantee maintained. |
| **Background Jobs** | Supabase pg_cron + Edge Functions / Inngest (free tier) | Trial expiry checks, stale draft cleanup, report generation. |
| **Search** | PostgreSQL full-text search (Phase 2) → Meilisearch (Phase 3) | pg FTS is free and good enough for document/client search. Meilisearch for fuzzy/typo-tolerant. |
| **Realtime** | Supabase Realtime (Postgres CDC) | Team collaboration: see edits live. Free tier covers early usage. |
| **Payments** | Razorpay | Indian market standard. No platform fee. Subscriptions API for plan management. |
| **Email** | Resend (3K/mo free) → scale to AWS SES ($0.10/1K emails) | Transactional: magic links, share notifications, payment receipts. |
| **Push** | Expo Push Notifications | Free, built into Expo. No separate service needed. |
| **Monitoring** | Sentry (errors) + PostHog (analytics, 1M events/mo free) | Full observability without cost at early stage. |
| **CI/CD** | GitHub Actions (2,000 min/mo free) + EAS Build | Automated TypeScript checks, test runs, OTA updates. |

---

## 4. Migration Path: Phase 1 → Phase 2

```
PHASE 1 (NOW)                    PHASE 2 (BACKEND)
─────────────                    ─────────────────
SQLite only          ──────►     SQLite + Supabase Postgres
No auth              ──────►     Supabase Auth (Google + Apple + Email Magic Link)
Local files          ──────►     Supabase Storage + local cache
No sync              ──────►     Cursor-pull / dirty-queue-push
Mock data            ──────►     Real CRUD via PostgREST
expo-print PDF       ──────►     Server-side PDF (share links)
Free                 ──────►     Still free (Supabase free tier)
```

### "Link Local to Cloud" Migration

When a user signs up after using Phase 1 offline:

```typescript
async function linkLocalToCloud(userId: string, tenantId: string) {
  // 1. Tag all local SQLite rows with the real tenant_id
  await db.execAsync(`UPDATE tenants SET id = ? WHERE id = 'default'`, [tenantId]);
  await db.execAsync(`UPDATE documents SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);
  await db.execAsync(`UPDATE templates SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);
  await db.execAsync(`UPDATE folders SET tenant_id = ? WHERE tenant_id = 'default'`, [tenantId]);

  // 2. Push everything to Supabase
  const allDocs = await db.getAllAsync('SELECT * FROM documents');
  await supabase.from('documents').upsert(allDocs);
  // ... repeat for all tables

  // 3. Set sync cursor to now
  await AsyncStorage.setItem('sync_cursor', new Date().toISOString());
}
```

---

## 5. API Design (Phase 2)

### REST Endpoints (auto-generated by PostgREST)

```
GET    /rest/v1/documents?tenant_id=eq.{id}&order=updated_at.desc
POST   /rest/v1/documents
PATCH  /rest/v1/documents?id=eq.{id}
DELETE /rest/v1/documents?id=eq.{id}   (soft delete via RPC)

GET    /rest/v1/templates?source=in.(default-fork,custom)
GET    /rest/v1/folders?parent_id=is.null
GET    /rest/v1/notifications?read=is.false&order=created_at.desc
```

### Custom RPC Endpoints (Edge Functions)

```
POST   /functions/v1/sync/pull     { last_pulled_at, tables[] }
POST   /functions/v1/sync/push     { changes[] }
POST   /functions/v1/doc-number    { tenant_id, doc_type }
POST   /functions/v1/share-link    { document_id, expires_in?, password? }
GET    /functions/v1/share/{token} → rendered HTML document
POST   /functions/v1/billing/webhook  (Razorpay)
```

---

## 6. Authentication Strategy

All methods are **completely free with unlimited usage**.

| Priority | Method | Free Limit | Monthly Cost |
|---|---|---|---|
| **Primary** | Google Sign-In | Unlimited forever | $0 |
| **iOS required** | Apple Sign-In | Unlimited forever | $0 |
| **Fallback** | Email Magic Link | 3,000/month (Resend SMTP) | $0 |

### Why This Combo

- **Google Sign-In** — one tap, no typing, no OTP wait. 95%+ of Indian Android users have a Google account. Handled via `expo-auth-session` + Supabase `signInWithIdToken`. Zero per-login cost.
- **Apple Sign-In** — mandatory if you offer social login on iOS App Store. Same flow as Google. Zero cost.
- **Email Magic Link** — fallback for the rare user without Google/Apple. Supabase sends a login link to their email (3/hr on built-in SMTP, or 3,000/month via Resend free tier). No password to remember.
- **No Phone OTP** — SMS costs money (₹0.15+ per OTP). Not worth it when Google Sign-In covers 99% of users for free.

### Implementation Flow

```
┌──────────────────────────────────────────────────┐
│              SIGN IN SCREEN                      │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │  ◉  Continue with Google      (primary)   │  │
│  └────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────┐  │
│  │  ◉  Continue with Apple       (iOS only)  │  │
│  └────────────────────────────────────────────┘  │
│                                                  │
│  ──────────── or ────────────                    │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │  📧 Sign in with Email                    │  │
│  └────────────────────────────────────────────┘  │
│                                                  │
│  User taps Google → Google consent → JWT → done  │
│  User taps Email → enters email → clicks magic   │
│  link in inbox → JWT → done                      │
└──────────────────────────────────────────────────┘
```

### Packages Needed

```
expo-auth-session         # Google OAuth flow
expo-apple-authentication # Apple Sign-In (iOS)
expo-crypto               # Required by expo-auth-session
expo-secure-store         # Store JWT securely on device
expo-web-browser          # Opens Google consent screen
@supabase/supabase-js     # signInWithIdToken, signInWithOtp
```

---

## 7. Security Architecture

```
┌─────────────────────────────────────────┐
│            SECURITY LAYERS              │
├─────────────────────────────────────────┤
│ 1. Cloudflare WAF + rate limiting       │  ← DDoS, bot protection
│ 2. Supabase Auth (JWT + RLS)            │  ← Identity + row-level access
│ 3. RLS on every table                   │  ← tenant_id = jwt.tenant_id
│ 4. Cloudinary unsigned presets (per env) │  ← Image upload control
│ 5. Edge Function validation             │  ← Input sanitization
│ 6. Share-link tokens (48-char hex)      │  ← Unguessable, expirable
│ 7. Soft delete (no data loss)           │  ← Recovery possible
│ 8. Encrypted at rest (Supabase default) │  ← AES-256
└─────────────────────────────────────────┘
```

---

## 8. Cost Projection

| Stage | MAU | Monthly Cost | Stack |
|---|---|---|---|
| **MVP (Phase 1)** | 0-100 | **$0** | SQLite only, no backend |
| **Early Growth (Phase 2)** | 100-10K | **$0** | Supabase free tier covers everything |
| **Growth** | 10K-50K | **$25-75/mo** | Supabase Pro ($25) + Resend paid ($20) + Sentry paid ($26) |
| **Scale** | 50K-200K | **$150-400/mo** | Supabase Pro + dedicated compute + R2 storage + Inngest |
| **Enterprise** | 200K+ | **$500+/mo** | Self-hosted Postgres on RDS/Neon + custom API on Fly.io |

---

## 9. Implementation Checklist (Phase 2)

### Sprint 1: Foundation (Week 1-2)
- [ ] Create Supabase project
- [ ] Run SQL migrations (all 8 Phase 1 tables + Phase 2 additions)
- [ ] Enable RLS on every table with tenant_id policies
- [ ] Configure Supabase Auth (Google OAuth + Apple OAuth + Email Magic Link)
- [ ] Create Cloudinary account + `docevo_unsigned` upload preset
- [ ] Create Cloudinary folders: `logos/`, `thumbs/`, `avatars/`
- [ ] No Supabase Storage needed — PDFs stay on-device
- [ ] Set up Sentry + PostHog SDKs in Expo app

### Sprint 2: Auth Flow (Week 2-3)
- [ ] Wire `AuthContext` to Supabase Auth (`signInWithIdToken` for Google/Apple, `signInWithOtp` for email magic link)
- [ ] Add Google Sign-In via `expo-auth-session` + Google Cloud Console OAuth client
- [ ] Add Apple Sign-In via `expo-apple-authentication` (required for iOS App Store)
- [ ] Add Email Magic Link as fallback (no password, just click link in email)
- [ ] Store JWT in secure storage (`expo-secure-store`)
- [ ] Implement "link local to cloud" migration
- [ ] Add biometric unlock (`expo-local-authentication`)
- [ ] Test: Google sign-in → create profile → dashboard
- [ ] Test: Apple sign-in → create profile → dashboard
- [ ] Test: Email magic link → create profile → dashboard

### Sprint 3: Sync Engine (Week 3-4)
- [ ] Create `push_changes` edge function
- [ ] Create `pull_changes` edge function
- [ ] Add `dirty_queue` table to local SQLite
- [ ] Implement background sync (every 30s when online)
- [ ] Handle conflict-copy for documents.sections_json
- [ ] Test: create doc offline → go online → verify sync

### Sprint 4: Cloud Features (Week 4-6)
- [ ] `claim-doc-number` edge function (atomic sequence)
- [ ] Server-side PDF generation for share links
- [ ] `generate-share-link` edge function
- [ ] Share-link web renderer (Vercel/Cloudflare Pages)
- [ ] Razorpay integration + webhook handler
- [ ] Team invite flow (tenant_members)

---

## 10. Decision: Why Supabase Over Alternatives

| Criteria | Supabase | Firebase | Appwrite | PocketBase | Custom (Node+Postgres) |
|---|---|---|---|---|---|
| **Relational DB** | Postgres | Firestore (NoSQL) | MariaDB | SQLite | Postgres |
| **RLS built-in** | Yes | No (security rules) | Limited | No | Manual |
| **Free tier** | Generous | Very generous | Self-host free | Self-host free | Hosting cost |
| **Auth (Google/Apple/Email)** | Built-in | Built-in | Built-in | No | Build yourself |
| **File storage + RLS** | Yes | Yes | Yes | Limited | S3 + custom |
| **Edge functions** | Deno (built-in) | Cloud Functions | Functions | No | Deploy separately |
| **Realtime** | Postgres CDC | Firestore listeners | Realtime | SSE | Build yourself |
| **Expo SDK fit** | `@supabase/supabase-js` | `@react-native-firebase` | `appwrite` | REST only | Custom |
| **Migration risk** | Low (standard Postgres) | High (proprietary) | Medium | Low | None |
| **Indian data residency** | AWS Mumbai region | Yes | Self-host | Self-host | Your choice |
| **Fits Docevo data model** | Perfect | Poor (NoSQL) | Good | OK | Perfect |

**Winner: Supabase** — relational model, built-in RLS, free tier covers Phase 2, standard Postgres means zero lock-in. If you ever outgrow Supabase, you `pg_dump` and move to any Postgres host.

---

## 11. Future-Proofing: Phase 3+ Architecture

```
Phase 3 additions (no re-architecture needed):
├── WhatsApp Business API    → Edge function + webhook
├── E-signatures             → share_links + signature_fields table
├── AI template suggestions  → pgvector + OpenAI embeddings
├── Web app                  → Same Supabase backend, React frontend
├── Multi-language           → i18n JSON bundles, no backend change
├── Audit log                → New table + DB triggers
└── White-label              → tenant.custom_domain + Cloudflare Workers
```

The architecture is designed so that **no Phase 3 feature requires re-architecting the backend**. New features are additive — new tables, new edge functions, new storage buckets. The core (Postgres + RLS + PostgREST + Auth) stays unchanged.
