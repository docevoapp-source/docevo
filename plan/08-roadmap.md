# 08 — Roadmap & Delivery Plan

Strategy: ship the **single-user, local-first MVP** first (it's 60% built in the POC),
put it in real photographers' hands, then add cloud/auth/monetization on proven demand.

---

## Phase 1 — MVP "Pro Tool" (4–6 weeks of focused work)

> Goal: a photographer runs their entire document flow on this app, offline, today.

### 1A — Foundation refactor (week 1–2) ⚠️ do this before adding features
- [ ] **Generic block renderer** replacing 7 hardcoded HTML generators
      (blocks: info-card, table, terms-list, text-block, signature-row, checklist)
- [ ] **Theme token system** + Royal Maroon preset (extract current CSS into tokens)
- [ ] Convert 7 POC templates into **pack JSON** (photography.v1) — verify pixel parity
- [ ] DB migration to the `06-data-model.md` schema (tenants, folders, templates,
      documents, number_sequences, term_sets)
- [ ] Local tenant profile (business info, logo) auto-injected into documents

### 1B — Documents module (week 2–3)
- [ ] Folder CRUD + file-manager screen (list/grid, search, sort, move, multi-select)
- [ ] Document lifecycle statuses + chips; auto-save drafts
- [ ] Creation wizard (recent templates row, destination folder)
- [ ] Auto-numbering per doc type
- [ ] Computed totals (subtotal/GST/grand total) with manual override
- [ ] Document Info screen (exports history)

### 1C — Template editor v2 (week 3–5)
- [ ] TP-02 with bottom modes: Fields / Theme / Preview
- [ ] Structural editing: add/remove/reorder sections & fields; block-type picker
- [ ] Start-from-blank
- [ ] Theme mode: 3 presets at launch (Royal, Ivory Minimal, Slate) + color/font/border overrides
- [ ] Save / Save-as-copy; defaults immutable (customise = fork)
- [ ] Template thumbnails (cached preview images)

### 1D — Shell & polish (week 5–6)
- [ ] 5-tab navigation with center Create sheet
- [ ] Dashboard: KPI cards, recents, quick-create, setup checklist
- [ ] Settings: Business Profile, Branding, Document Defaults, Data export (ZIP)
- [ ] Design-system pass (tokens from `07-design-system.md`), empty states, skeletons,
      undo toasts
- [ ] Onboarding-lite: industry select + business name on first launch (no auth yet)

**Release: sideload/TestFlight to 5–10 real photographers. Collect usage friction.**

---

## Phase 2 — Cloud & Accounts (4–6 weeks)

> Goal: real signup, data safety, multi-device — the `01-…auth.md` flow goes live.

- [ ] Supabase project: schema + RLS, email-OTP auth, storage buckets
- [ ] Full auth flow (S-01…S-08) + link-local-data-to-account migration
- [ ] Sync engine (cursor pull / dirty-queue push, conflict rules)
- [ ] Server-side number sequence claiming
- [ ] Packs served from backend (versioned), pack #2: Event Management
- [ ] Plans & Billing screen + Razorpay (UPI) subscriptions; trial countdown logic
- [ ] Team members (invite by email, Member role)
- [ ] Client autocomplete (clients table from past documents)
- [ ] Notifications: trial, stale-draft, sync events
- [ ] Dark mode

**Release: Play Store + App Store public launch (Photography + Event packs).**

---## Phase 3 — Client-Facing & Growth (ongoing)

- [ ] **Share as Link**: hosted document view (mobile-perfect web render)
- [ ] Client actions: Approve, e-Sign (draw on screen), fill (shot list / feedback)
- [ ] Signed-PDF stamping + audit trail (timeline in D-06)
- [ ] Reminder engine: payment due, event approaching, follow-up nudges
- [ ] Dashboard analytics v2 (monthly trends, conversion quote→invoice)
- [ ] Packs 3–5 (Catering, Makeup, Generic); pack marketplace groundwork
- [ ] Web app (template editing on desktop is a known power-user ask)
- [ ] WhatsApp Business API sending (post links/PDFs directly)

---

## Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Generic renderer regresses the polished POC output | Golden-file test: render pack templates, diff HTML against POC output before/after |
| Template editor scope creep (it can absorb infinite effort) | MVP locks to 6 block types + 3 presets; everything else is Phase 2+ |
| Sync conflicts corrupt documents | Conflict-copy rule (never merge sections JSON), soft deletes, full local export always available |
| Trial→paid conversion unknown | Phase 1 sideload cohort gives real usage data before pricing is locked |
| Single dev bandwidth | Phases are independently shippable; Phase 1 alone is a sellable tool |

---

## Success Metrics

- **Phase 1:** time-to-first-exported-PDF < 5 min; ≥ 3 documents/user/week in pilot cohort
- **Phase 2:** signup completion ≥ 70%; trial→paid ≥ 8%; sync error rate < 0.5%
- **Phase 3:** ≥ 40% of shared docs opened by clients; ≥ 15% signed via link
