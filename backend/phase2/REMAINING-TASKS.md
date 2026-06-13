# Phase 2 — Task Tracker

Everything in `backend/phase2/` (schema, seed, edge functions) is **designed, written, and deployed**.

---

## Sprint 1: Cloud Setup — DONE (Jun 12-13, 2026)

| Task | Status | Details |
|---|---|---|
| Supabase project | Done | `ptowydxccxsnlnbawsyy` (ap-south-1 Mumbai) |
| Schema (16 tables) | Done | `99-full-schema.sql` executed in SQL Editor |
| Seed data (80+ rows) | Done | `99-seed-all.sql` — 6 packs, 42 templates, sample tenant |
| Google OAuth (3 client IDs) | Done | Web + Android + iOS — Web added to Supabase Auth |
| Email Magic Link | Done | Enabled in Supabase Auth → Providers → Email |
| Cloudinary | Done | Cloud: `dqehxslde`, preset: `docevo_unsigned` |
| Sentry | Done | DSN saved to .env |
| PostHog | Done | Project 468680, US Cloud, API key saved to .env |
| Edge functions (6) | Done | All deployed via `deploy.sh` |

**Skipped (deferred to Sprint 4):**
- Apple Sign-In — needs Apple Developer account ($99/yr)
- Razorpay — test key obtained, KYC skipped, full setup in Sprint 4

---

## Sprint 2: Auth Flow — PENDING (next)

- [ ] Install packages:
  ```
  @supabase/supabase-js
  expo-auth-session
  expo-apple-authentication
  expo-crypto
  expo-secure-store
  expo-web-browser
  ```
- [ ] Create `src/services/supabase.ts` — Supabase client init
- [ ] Upgrade `AuthContext` to use Supabase Auth:
  - [ ] `signInWithIdToken()` for Google/Apple
  - [ ] `signInWithOtp()` for Email Magic Link
  - [ ] Store JWT in `expo-secure-store`
  - [ ] Auto-refresh token on expiry
- [ ] Add Google Sign-In button (expo-auth-session + Google OAuth)
- [ ] Add Apple Sign-In button (expo-apple-authentication, iOS only)
- [ ] Add Email Magic Link flow (enter email → check inbox → auto-login)
- [ ] Wire Sign-In screen to real auth (currently mock `signIn()`)
- [ ] Wire Sign-Out to `supabase.auth.signOut()`
- [ ] Add biometric unlock (expo-local-authentication) — optional
- [ ] Handle "link local to cloud" migration (re-tag local SQLite rows with real tenant UUID)
- [ ] Test: Google → profile created → dashboard
- [ ] Test: Magic link → profile created → dashboard

## Sprint 3: Sync Engine — PENDING

- [ ] Add `dirty_queue` table to local SQLite schema
- [ ] Create `src/services/sync.ts`:
  - [ ] `pullChanges()` — call pull-changes edge function
  - [ ] `pushChanges()` — read dirty_queue, call push-changes edge function
  - [ ] `syncAll()` — push then pull
- [ ] Add dirty-queue writes to all CRUD operations
- [ ] Background sync: run `syncAll()` every 30s when online
- [ ] Foreground sync: run `syncAll()` on app open
- [ ] Network status: use `@react-native-community/netinfo`
- [ ] Handle conflict-copy on push conflicts
- [ ] Sync status indicator in UI
- [ ] Test: create doc offline → go online → verify sync
- [ ] Test: edit doc on two devices → verify conflict copy
- [ ] Test: delete doc → verify soft-delete syncs

## Sprint 4: Cloud Features — PENDING

- [ ] Wire `claim-doc-number` edge function to document creation
- [ ] Image upload to Cloudinary (logo, avatar, template thumbnails)
- [ ] Share-as-link (generate-share-link edge function)
- [x] Share-link web renderer — built at `share-renderer/` (deploy to Vercel)
- [ ] Team invite flow (tenant_members + send-notification)
- [ ] Razorpay subscription (full setup + checkout + webhook)
- [ ] Push notifications (Expo push token + notification bell)

## Sprint 5: Polish & Testing — PENDING

- [ ] Integrate Sentry SDK (`sentry-expo`)
- [ ] Integrate PostHog SDK (`posthog-react-native`)
- [ ] Offline-first edge case testing (large sync, slow network, app killed during sync)
- [ ] Security review (RLS, share tokens, webhook signatures, JWT handling)
- [ ] Performance testing (sync time, DB queries, image upload)
- [ ] App Store / Play Store prep

---

## Files That Need Creating in App (`docevo/src/`)

| File | Sprint | Purpose |
|---|---|---|
| `src/services/supabase.ts` | 2 | Supabase client initialization |
| `src/context/AuthContext.tsx` | 2 | Upgrade existing mock → Supabase Auth |
| `src/services/sync.ts` | 3 | Sync engine (pull, push, conflict handling) |
| `src/hooks/useSync.ts` | 3 | Background sync hook |
| `src/hooks/useNetworkStatus.ts` | 3 | Online/offline detection |
| `src/services/cloudinary.ts` | 4 | Image upload + URL generation |
| `src/services/shareLink.ts` | 4 | Share link creation + URL building |
| `src/services/notifications.ts` | 4 | Push token registration + notification fetch |

---

## Timeline Estimate

| Sprint | Duration | Status |
|---|---|---|
| Sprint 1: Cloud Setup | 1–2 days | **DONE** |
| Sprint 2: Auth Flow | 3–5 days | Pending |
| Sprint 3: Sync Engine | 4–6 days | Pending |
| Sprint 4: Cloud Features | 5–7 days | Pending |
| Sprint 5: Polish | 2–3 days | Pending |
| **Total** | **~3–4 weeks** | Sprint 1 complete |
