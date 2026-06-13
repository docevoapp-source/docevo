# 00 — Product Overview

> **DocCraft** (working name) — a multi-tenant document generation & management platform
> for service businesses: photographers, event planners, caterers, decorators, makeup
> artists, and any small business that runs on quotations, contracts, invoices and receipts.

---

## 1. Vision

Small service businesses in India (and beyond) still manage critical paperwork through
WhatsApp images, Word files, and hand-written receipts. DocCraft gives them:

1. **Professional documents in minutes** — industry-tailored templates, branded with
   their logo, exported as polished PDFs.
2. **A single organised home** for every document — folders, search, statuses.
3. **A client-facing flow** — share a document by link; the client views, approves,
   signs or fills it. No printing, no scanning.

**One-line pitch:** *"Canva for business paperwork — tuned to your industry."*

---

## 2. Core Concepts & Terminology

| Term | Meaning |
|---|---|
| **Tenant / Business** | A registered company account. All data is isolated per tenant. |
| **Industry Pack** | A bundle seeded at signup: default templates + document types + terminology for that industry (Photography, Event Management, Catering, …). |
| **Template** | A reusable document blueprint: sections → fields/blocks + a theme. Default (from pack), Custom (user-made), or Blank. |
| **Document** | A filled instance of a template, stored in a folder, with a lifecycle status. |
| **Theme** | The visual identity of a document (colors, fonts, borders, header style) — independent of the app's UI theme. |
| **Client** | The recipient of a document. In v1 they do NOT need an account — they interact through secure share links. |

> **Decision — why "Client" replaces the rough plan's "user" type:** a wedding client will
> never download an app to view one quotation. A share link with view/approve/sign removes
> that friction entirely and is the industry standard (PandaDoc, HoneyBook, Bonsai all work
> this way). Full client accounts/portal become a Phase 3 feature once there is repeat value.

---

## 3. Personas

### P1 — Ravi, Wedding Photographer (primary)
- 28, Nagpur. Solo + 2 freelancers during season. Books 30–40 weddings/year.
- Pain: quotations made in Word, edited per client, looks unprofessional; loses track of
  which client signed what; payment reminders are manual.
- Needs: fast quotation → agreement → invoice → receipt chain, branded, on his phone.

### P2 — Sneha, Event Planner (secondary)
- 34, Pune. Team of 5. Manages vendors + clients per event.
- Pain: many document types per event (vendor POs, client contracts, checklists),
  scattered across Drive folders.
- Needs: folder-per-event organisation, team access (Phase 2), template consistency.

### P3 — The Client (recipient)
- Receives a link on WhatsApp. Opens on phone. Wants to read, maybe sign, in <2 minutes.
- Needs: zero login, mobile-perfect rendering, obvious "Approve / Sign" action.

---

## 4. Industry Packs (launch order)

| # | Pack | Seeded templates |
|---|---|---|
| 1 | **Photography & Videography** | Quotation, Service Agreement, Tax Invoice, Payment Receipt, Shot List, Delivery Challan, Feedback Form *(already built in POC)* |
| 2 | Event Management | Event Proposal, Vendor PO, Client Contract, Run-sheet, Invoice, Receipt, Feedback |
| 3 | Catering | Menu Quotation, Order Confirmation, Invoice, Delivery Note |
| 4 | Makeup & Styling | Booking Form, Quotation, Receipt, Consent Form |
| 5 | Generic / Freelancer | Quotation, Contract, Invoice, Receipt (neutral wording) |

A pack is **data, not code**: a JSON bundle of template definitions + label overrides
(e.g., Photography says "Wedding Date", Catering says "Event Date"). Adding a new
industry must never require an app release once packs load from the backend (Phase 2).

---

## 5. Monetization

| Plan | Price (indicative) | Limits |
|---|---|---|
| **Trial** (default at signup) | Free, 30 days, **no card** | Full features, watermark-free, 1 user |
| **Starter** | ₹299/mo | 50 documents/mo, 10 custom templates, 1 user |
| **Pro** | ₹699/mo | Unlimited documents, unlimited templates, e-signature, 3 users |
| **Business** (Phase 3) | ₹1,499/mo | Teams, roles, client portal, API |

Trial expiry behaviour: account becomes **read-only** (never deletes data) + a persistent
upgrade banner. Never hold a user's documents hostage — export always works.

---

## 6. Technical Strategy (summary — details in `06-data-model.md`)

| Phase | Architecture |
|---|---|
| **Phase 1 (MVP)** | Evolve the existing Expo POC. Local-first: SQLite on device, no login required to *use* the app offline. Industry packs bundled in-app. |
| **Phase 2 (Cloud)** | Supabase backend: email-OTP auth (built-in), Postgres with Row-Level Security for tenant isolation, Storage for logos/PDFs, sync layer. Signup flow from `01-user-roles-and-auth.md` goes live here. |
| **Phase 3 (Growth)** | Teams & roles, client share links + e-sign, payments integration, web app. |

> **Decision — why local-first MVP:** the POC already proves templates → editor → PDF on
> device. Shipping value to real photographers in weeks beats spending months on auth +
> multi-tenancy before anyone has used the editor. The data model is designed for sync
> from day one (UUIDs, `updatedAt`, tenant column) so Phase 2 is additive, not a rewrite.

---

## 7. Plan File Index

| File | Contents |
|---|---|
| `00-product-overview.md` | This file — vision, personas, packs, monetization, strategy |
| `01-user-roles-and-auth.md` | Roles, signup/OTP, company setup wizard, trial activation |
| `02-screen-map.md` | Complete screen inventory + navigation architecture |
| `03-documents-module.md` | File manager, document creation wizard, lifecycle, sharing |
| `04-templates-module.md` | Template library + the full Template Editor specification |
| `05-dashboard-and-settings.md` | Home dashboard, notifications, settings, billing |
| `06-data-model.md` | Entities, SQLite schema, multi-tenant cloud schema, sync |
| `07-design-system.md` | App UI style, tokens, components, document themes |
| `08-roadmap.md` | Phased delivery plan with milestones |
