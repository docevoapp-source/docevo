# 05 — Dashboard, Notifications & Settings

---

## 1. T-01 — Home / Dashboard

Purpose: *orientation + fast action*, not analytics theater. Most-used info at top-left
(F-pattern), one primary action always visible.

```
┌──────────────────────────────────┐
│ Good morning, Ravi        🔔(2)  │
│ Sharma Photography · Pro Trial   │
│──────────────────────────────────│
│ [Setup checklist 3/6 ▸]          │  ← only while incomplete, then disappears
│──────────────────────────────────│
│ ┌─────────┐ ┌─────────┐          │
│ │ 12      │ │ ₹84,500 │          │  ← This month: documents · invoiced value
│ │ Docs    │ │ Invoiced│          │
│ └─────────┘ └─────────┘          │
│ ┌─────────┐ ┌─────────┐          │
│ │ 3 Drafts│ │ 5 Shared│          │  ← tap any card → filtered Documents list
│ └─────────┘ └─────────┘          │
│──────────────────────────────────│
│ Recent documents                  │
│  📄 Quotation — Verma   [Draft]  │
│  📄 Invoice INV-04      [Shared] │
│  ⋯ (5 max, "See all ▸")          │
│──────────────────────────────────│
│ Quick create                      │
│  [Quotation] [Invoice] [Receipt] │  ← top 3 doc types for the pack, 1-tap to wizard
└──────────────────────────────────┘
```

- **KPI cards are tappable filters**, not dead numbers.
- "₹ Invoiced" computed from invoice-type documents' grand-total field (best-effort;
  hidden if zero data).
- **Trial banner logic:** none until day 23; days 23–30 a slim card ("7 days left —
  see plans"); post-expiry persistent banner + read-only mode. Never nag earlier.
- MVP ships: greeting, checklist, 4 KPI cards, recents, quick-create. Charts/reminders
  later (user explicitly deferred notification planning).

### N-01 — Notifications (placeholder in MVP)
- Bell icon with badge → simple chronological list.
- MVP sources: trial reminders, "draft untouched 7 days", export completed.
- Architecture note: store as `notifications` table from day 1 (type, payload, readAt) so
  future reminder engine (payment due, event date approaching) just inserts rows.

---

## 2. T-04 — Settings Hub

Grouped list (iOS-style), each row → detail screen:

```
ACCOUNT
  👤 Business Profile        (ST-01)
  🎨 Branding & Theme        (ST-02)
  📄 Document Defaults       (ST-03)
  👥 Team Members  [Phase 2] (ST-04)

SUBSCRIPTION
  💳 Plan & Billing          (ST-05) — "Pro Trial · 18 days left"

DATA
  🗄 Data & Backup           (ST-06)
  🔒 Security                (ST-07)

  ❓ Help & About            (ST-08)
  ↪ Sign out
```

### ST-01 Business Profile
Business name, owner name, phone, email, address, city, GST No., PAN, website/social.
These values **auto-fill every document's business block** — edit once, applies to new
documents (existing documents keep their values).

### ST-02 Branding & Theme
- Logo upload (crop square + transparent-friendly), auto-monogram fallback.
- Brand color picker → seeds the default document theme.
- Default theme preset selection (the one new templates inherit).
- Signature image upload (drawn or photographed) for signature blocks.

### ST-03 Document Defaults
- **Numbering sequences** per doc type: prefix, year toggle, next number, padding —
  preview "INV-2026-007". Editable counter (people migrate mid-year).
- Tax defaults: GST %, GSTIN display toggle, SAC/HSN code.
- Currency & locale (₹ formatting, date format DD/MM/YYYY).
- **T&C bank:** reusable saved term-sets; template editor's terms-list block can
  "import from T&C bank".
- Default footer / blessing line.

### ST-05 Plan & Billing (P-01)
- Current plan card, trial countdown, usage meters (documents this month, custom
  templates, storage).
- Plan comparison (3 columns max, recommended highlighted), upgrade CTA.
- Phase 2: Razorpay integration (UPI-first for India), invoices for the subscription
  itself, cancel flow (no guilt-trip dark patterns — plain confirm).

### ST-06 Data & Backup
- Export everything (ZIP: JSON + PDFs) — trust anchor; data is never hostage.
- Local backup/restore file (Phase 1), cloud sync status (Phase 2), trash (30-day).

### ST-07 Security
- Change password, biometric app-lock toggle, active sessions list + logout-all (Ph.2).

---

## 3. Cross-Cutting UX Standards

- **Empty states everywhere** with one CTA (the empty state *is* the feature's onboarding).
- **Toasts** for confirmations (bottom, 3–4 s, with Undo where applicable); **alerts**
  only for destructive confirms.
- **Skeleton loaders** for dashboard cards & lists (no blocking spinners).
- All destructive actions: red, separated from primary actions, named specifically
  ("Delete 'Sharma Wedding'?" not "Are you sure?").
- Offline-first: every screen works without network in Phase 1; Phase 2 shows a quiet
  sync indicator, never blocks on connectivity.
