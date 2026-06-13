# 02 — Screen Map & Navigation Architecture

---

## 1. Navigation Model

```
ROOT
├── Auth Stack (no session)
│   S-01 Welcome · S-02 Industry · S-03 OTP · S-04 Profile · S-05 Business · S-06 Trial · S-07 Login · S-08 Reset
│
└── Main App (session / local mode)
    ├── Bottom Tab Bar (5 slots)
    │   ├── 🏠 Home          (T-01 Dashboard)
    │   ├── 📁 Documents     (T-02 File Manager)
    │   ├── ➕ CREATE        (center FAB — opens Create Sheet, not a tab screen)
    │   ├── 📑 Templates     (T-03 Template Library)
    │   └── ⚙️ Settings      (T-04 Settings Hub)
    │
    └── Stack screens (pushed over tabs)
        D-01 Folder View            D-02 Document Wizard (template pick → fill)
        D-03 Document Editor        D-04 Document Preview & Export
        D-05 Share Sheet            D-06 Document Info / History
        TP-01 Template Preview      TP-02 Template Editor (Fields/Theme/Save modes)
        TP-03 Theme Gallery         ST-01..ST-08 Settings detail screens
        N-01 Notifications          P-01 Plans & Billing
```

**Why a center Create button:** "create a document" is the #1 action of the entire
product. It deserves the thumb-zone center slot (Fitts's law) and works from any tab.
Tab count stays at 5 (Miller-safe).

**Create Sheet** (bottom sheet, 3 options max):
1. **New Document** → D-02 wizard
2. **New Template** → TP-02 (blank)
3. **New Folder** → inline name dialog (creates in current/root folder)

---

## 2. Complete Screen Inventory

### Auth (8 screens) — detailed in `01-user-roles-and-auth.md`

| ID | Screen | Purpose |
|---|---|---|
| S-01 | Welcome | Value prop + Get Started / Sign In |
| S-02 | Industry Select | Choose industry pack |
| S-03 | Email + OTP | Verify email |
| S-04 | Create Profile | Name + password |
| S-05 | Business Setup | Company essentials (3 required fields) |
| S-06 | Trial Activated | Confirmation → dashboard |
| S-07 | Login | Email + password + biometric |
| S-08 | Password Reset | OTP-based reset |

### Tab roots (4 screens)

| ID | Screen | Purpose |
|---|---|---|
| T-01 | Home / Dashboard | KPIs, recent docs, setup checklist, notifications entry |
| T-02 | Documents | Folder/file manager (root level) |
| T-03 | Templates | My Templates / Default Templates / Start Blank |
| T-04 | Settings | Grouped settings hub |

### Documents module — detailed in `03-documents-module.md`

| ID | Screen | Purpose |
|---|---|---|
| D-01 | Folder View | Contents of a folder (same component as T-02, scoped) |
| D-02 | Document Wizard | Step 1 pick template → Step 2 fill (editor) |
| D-03 | Document Editor | Form-style editing of all sections/fields/tables |
| D-04 | Preview & Export | WebView render, PDF export, print, share |
| D-05 | Share Sheet | PDF / link (Ph.3) / WhatsApp / email |
| D-06 | Document Info | Status, history, exports list, linked client |

### Templates module — detailed in `04-templates-module.md`

| ID | Screen | Purpose |
|---|---|---|
| TP-01 | Template Preview | Read-only render + [Use] [Customise] |
| TP-02 | Template Editor | Full editor: Fields / Theme / Save bottom modes |
| TP-03 | Theme Gallery | Pick & preview document themes |

### Dashboard & settings — detailed in `05-dashboard-and-settings.md`

| ID | Screen | Purpose |
|---|---|---|
| N-01 | Notifications | Reminders & activity (placeholder list in MVP) |
| ST-01 | Business Profile | Company info + logo |
| ST-02 | Branding | Logo, brand color, default theme, signature image |
| ST-03 | Document Defaults | Numbering (INV-2026-###), GST defaults, currency, T&C bank |
| ST-04 | Team Members | Invite/manage (Phase 2) |
| ST-05 | Plans & Billing (P-01) | Current plan, usage meters, upgrade |
| ST-06 | Data & Backup | Export all data, import, local backup |
| ST-07 | Security | Password, biometric, sessions |
| ST-08 | About / Help | Support, legal, version |

**Total: ~26 screens** (MVP ships ~16 of them — see `08-roadmap.md`).

---

## 3. Key User Journeys

### J1 — First document (new user), target < 5 min
```
Signup (2 min) → Dashboard empty-state CTA → D-02 pick Quotation →
D-03 fill (tables prefilled from pack) → D-04 preview → Export PDF → share on WhatsApp
```

### J2 — Repeat document (returning user), target < 90 sec
```
➕ Create → New Document → recent templates row (1 tap) →
fill only client fields (business fields auto-filled from Settings) → Export
```

### J3 — Customise a template once, reuse forever
```
T-03 Templates → default template ⋯ → Customise → TP-02 editor →
edit fields + apply brand theme → Save As → "My Wedding Quote v2" → appears in My Templates
```

### J4 — Organise an event
```
T-02 Documents → New Folder "Sharma Wedding — Dec 2026" →
create quotation, agreement, invoice inside it → folder shows 3 docs with status chips
```

---

## 4. Global Navigation Rules

- Every pushed screen has a back affordance top-left; system back gesture always works.
- Unsaved-changes guard on D-03 and TP-02 only ("Keep editing / Discard") — auto-save
  drafts every 10 s makes this rare.
- Deep links (Phase 2+): `doccraft://doc/{id}`, `doccraft://template/{id}` — needed for
  notification taps and share links.
- Tab state is preserved when switching tabs (no reset to root).
- Pull-to-refresh on Home & Documents (sync trigger in Phase 2).
