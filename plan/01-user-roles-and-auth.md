# 01 — User Roles, Onboarding & Auth

---

## 1. Roles

| Role | Scope | Phase |
|---|---|---|
| **Owner** | Created the business account. Full control incl. billing & delete. | 1 |
| **Member** | Invited team member. Create/edit documents & templates; no billing. | 2 |
| **Client (recipient)** | No account. Interacts via secure share links (view / approve / sign / fill). | 3 |

> The rough plan's "user vs industries" split is resolved as: everyone who *signs up* is a
> Business (tenant). Industry is a **property chosen during signup**, not a different user
> type. "Plain users" (freelancers without a registered company) simply pick the
> Generic pack and skip company-only fields — same flow, fewer required fields.

---

## 2. Auth Flow Overview

```
Launch
  └─► Splash (auth check)
        ├─ has session ──────────► Main App (tabs)
        └─ no session
             └─► Welcome screen
                   ├─ [Get Started]  ─► Signup flow (below)
                   └─ [Sign In]      ─► Login
```

**Critical-path rule:** signup to dashboard in **≤ 4 screens** of actual input.
Everything optional moves into the dashboard "setup checklist" instead (Zeigarnik effect:
a visible 60%-complete profile drives completion better than a long forced wizard).

---

## 3. Screens

### 3.1 Welcome / Landing  `(S-01)`
- Brand mark, one-line value prop, 3 rotating preview cards of finished documents.
- Primary CTA: **Get Started — free for 30 days** (single, dominant — Von Restorff).
- Secondary: *Sign In* (text link).
- No feature carousels to swipe through — users skip them.

### 3.2 Industry Select  `(S-02)`
- Card grid (2-col) of industry packs with icon + name + "includes X templates".
- Selecting a card shows a mini preview strip of that pack's template thumbnails.
- "Other / General business" always last (Generic pack).
- **Why first?** It personalises every subsequent screen (copy, examples, seeded
  templates) and is the highest-signal question we can ask.

### 3.3 Email + OTP  `(S-03)`
- Step 1: email input → [Send Code].
- Step 2 (same screen, inline transform): 6-digit OTP boxes, auto-advance,
  auto-submit on 6th digit, paste support, resend with 30s countdown.
- Errors inline ("Code didn't match — try again or resend"), never alert boxes.
- Phase 2 backend: Supabase `signInWithOtp` — email OTP is first-class, no custom infra.

### 3.4 Create Profile  `(S-04)`
- Fields: Full name, Password (with strength meter + show toggle), Confirm not needed
  (show-password replaces confirm — fewer fields, same safety).
- Username = email (no separate username; one less thing to forget. Display name ≠ login).

### 3.5 Business Setup  `(S-05)` — ONE screen, not a wizard
Required (3 fields only):
- Business name
- City
- Phone (pre-filled country code)

Optional — collapsed "Add more details" accordion:
- Logo upload (camera / gallery / skip — a monogram is auto-generated from initials)
- Address, GST No., PAN, website, social links

> Everything optional here re-surfaces as the **Setup Checklist** card on the dashboard
> ("Complete your profile — 3 of 6 done") so skipping costs nothing.

### 3.6 Trial Activation  `(S-06)` — confirmation, not a decision
- "Your 30-day Pro trial is active. No card needed."
- Shows what's included (3 bullets max) + trial end date.
- Single CTA: **Go to Dashboard**.
- NO plan-selection screen at signup — choosing between plans before using the product
  is pure friction; the default trial covers everyone (Hick's law).

### 3.7 Login  `(S-07)`
- Email + password, [Forgot password → OTP reset reusing S-03 pattern].
- Biometric unlock (Face/Touch ID) offered after first successful login.

### 3.8 Forgot / Reset Password  `(S-08)`
- Email → OTP (S-03 component reused) → new password → auto-login.

---

## 4. Onboarding Funnel Summary

```
S-01 Welcome ─► S-02 Industry ─► S-03 Email+OTP ─► S-04 Profile ─► S-05 Business ─► S-06 Trial ─► Dashboard
                 (1 tap)          (2 inputs)        (2 inputs)      (3 inputs)       (0 inputs)
```
Total required inputs: **7**. Target completion time: **under 2 minutes**.

First-run dashboard state (empty states are the onboarding):
- Hero card: "Create your first document" → opens template picker pre-filtered to pack.
- Setup checklist card (logo, business details, first template customised, first export).

---

## 5. Session & Security

- JWT session (Supabase) with refresh; biometric gate optional for app open.
- Local-first Phase 1: app works fully without an account; signing in later **links** the
  local SQLite data to the new tenant and syncs up (never wipe local data).
- OTP rate limiting, device list in Settings (Phase 2), logout-all.
- All tenant data isolated by `tenant_id` + Postgres RLS — see `06-data-model.md`.
