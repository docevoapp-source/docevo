# 09 — Wireframes (All Screens)

> **Purpose:** hand this file to a design tool (Google Stitch, Claude, Figma AI) to generate
> high-fidelity mobile designs. Every screen has: layout wireframe, component annotations,
> and states. Visual language comes from `07-design-system.md` — paste both files together
> when prompting a design tool.
>
> **Device frame:** 375 × 812 (mobile portrait, iOS-style). All screens mobile-only for v1.
>
> **Global tokens (summary):** bg `#F5F6F8` · surface `#FFFFFF` · primary `#2F5AF3` ·
> ink `#16181D` · font *Plus Jakarta Sans* · card radius 14 · screen gutter 16 ·
> primary button height 50/radius 12 · bottom tab bar 5 slots with raised center ➕ (56px circle).

---

# PART A — AUTH & ONBOARDING

---

## S-01 · Welcome

Purpose: value prop + single entry CTA.

```
┌─────────────────────────────┐
│                             │  ← status bar
│         [◆ LOGO]            │  ← brand mark, 64px, centered, top 25%
│        DocCraft             │  ← app name, 28 semibold
│  Professional documents     │
│  for your business in       │  ← value prop, 17, ink-2, 2 lines, centered
│  minutes.                   │
│                             │
│   ┌─────┐ ┌─────┐ ┌─────┐   │
│   │doc  │ │doc  │ │doc  │   │  ← 3 floating preview cards of finished PDFs,
│   │thumb│ │thumb│ │thumb│   │     slight rotation (-6°/0°/+6°), auto cross-fade
│   └─────┘ └─────┘ └─────┘   │
│                             │
│ ┌─────────────────────────┐ │
│ │ Get Started — free 30d  │ │  ← primary button, full width
│ └─────────────────────────┘ │
│   Already have an account?  │
│         Sign In             │  ← text link, primary color
│                             │
└─────────────────────────────┘
```
Notes: no carousel/skip dots. Single screen. Background: subtle gradient bg → surface.

---

## S-02 · Industry Select

Purpose: choose industry pack (personalizes everything after).

```
┌─────────────────────────────┐
│ ←                    1 of 4 │  ← back + step indicator (caption, ink-3)
│ What's your business?       │  ← 28 semibold
│ We'll set up templates       │
│ made for your industry.     │  ← 15, ink-2
│                             │
│ ┌───────────┐ ┌───────────┐ │
│ │ 📷        │ │ 🎪        │ │  ← 2-col card grid, cards 14 radius
│ │Photography│ │  Event    │ │     icon 32, name 15 semibold
│ │& Video    │ │ Management│ │
│ │7 templates│ │7 templates│ │  ← caption ink-3
│ └───────────┘ └───────────┘ │
│ ┌───────────┐ ┌───────────┐ │
│ │ 🍽 Catering│ │ 💄 Makeup │ │
│ └───────────┘ └───────────┘ │
│ ┌─────────────────────────┐ │
│ │ 💼 Other / General      │ │  ← full-width card, always last
│ └─────────────────────────┘ │
│ ╌╌ selected: preview strip ╌│  ← on select: horizontal row of 4 template
│  ▢ ▢ ▢ ▢                    │     thumbnails slides up (height 96)
│ ┌─────────────────────────┐ │
│ │       Continue          │ │  ← primary, disabled until selection
│ └─────────────────────────┘ │
└─────────────────────────────┘
```
States: card selected = 2px primary border + primary-soft bg.

---

## S-03 · Email + OTP (one screen, two stages)

```
STAGE 1 — EMAIL                 STAGE 2 — OTP (inline transform)
┌─────────────────────────────┐ ┌─────────────────────────────┐
│ ←                    2 of 4 │ │ ←                    2 of 4 │
│ Verify your email           │ │ Enter the code              │
│ We'll send a 6-digit code.  │ │ Sent to ravi@gmail.com ✎    │  ← ✎ = edit email, back to stage 1
│                             │ │                             │
│ Email                       │ │  ┌─┐ ┌─┐ ┌─┐ ┌─┐ ┌─┐ ┌─┐   │  ← 6 OTP boxes 48×56,
│ ┌─────────────────────────┐ │ │  │4│ │7│ │ │ │ │ │ │ │ │   │     auto-advance, paste support,
│ │ name@business.com       │ │ │  └─┘ └─┘ └─┘ └─┘ └─┘ └─┘   │     auto-submit on 6th digit
│ └─────────────────────────┘ │ │                             │
│                             │ │  ⚠ Code didn't match — try  │  ← inline error (danger), shake anim
│ ┌─────────────────────────┐ │ │    again or resend          │
│ │       Send Code         │ │ │                             │
│ └─────────────────────────┘ │ │  Resend code in 0:24        │  ← countdown → becomes link
└─────────────────────────────┘ └─────────────────────────────┘
```

---

## S-04 · Create Profile

```
┌─────────────────────────────┐
│ ←                    3 of 4 │
│ Create your account         │
│                             │
│ Full name                   │
│ ┌─────────────────────────┐ │
│ │ Ravi Sharma             │ │
│ └─────────────────────────┘ │
│ Password                    │
│ ┌─────────────────────────┐ │
│ │ ••••••••            👁  │ │  ← show/hide toggle (replaces confirm field)
│ └─────────────────────────┘ │
│ ▰▰▰▱  Good password         │  ← strength meter, 4 segments, colored
│                             │
│ ┌─────────────────────────┐ │
│ │       Continue          │ │
│ └─────────────────────────┘ │
│  By continuing you agree    │
│  to Terms & Privacy         │  ← caption, links
└─────────────────────────────┘
```

---

## S-05 · Business Setup

```
┌─────────────────────────────┐
│ ←                    4 of 4 │
│ About your business         │
│ This appears on your        │
│ documents automatically.    │
│                             │
│ Business name *             │
│ ┌─────────────────────────┐ │
│ │ Sharma Photography      │ │
│ └─────────────────────────┘ │
│ City *          Phone *     │
│ ┌───────────┐ ┌───────────┐ │  ← 2-col row
│ │ Nagpur    │ │+91 98XXX  │ │
│ └───────────┘ └───────────┘ │
│                             │
│ ▸ Add more details          │  ← collapsed accordion:
│   (logo, GST, address…)     │     logo upload (square crop + monogram fallback),
│                             │     address, GST No., PAN, website, Instagram
│ ┌─────────────────────────┐ │
│ │     Finish Setup        │ │
│ └─────────────────────────┘ │
│       Skip for now          │  ← text link, ink-3 (fills "My Business" placeholder)
└─────────────────────────────┘
```

---

## S-06 · Trial Activated

```
┌─────────────────────────────┐
│                             │
│          🎉  (confetti,     │  ← one-time confetti burst
│         once only)          │
│      ✓ in circle, success   │
│                             │
│   Your 30-day Pro trial     │
│       is active!            │  ← 22 semibold
│   No card required.         │
│                             │
│  ✓ All templates & themes   │
│  ✓ Unlimited documents      │  ← exactly 3 bullets
│  ✓ PDF export & sharing     │
│                             │
│  Trial ends 12 Jul 2026     │  ← caption ink-3
│                             │
│ ┌─────────────────────────┐ │
│ │    Go to Dashboard      │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

---

## S-07 · Login

```
┌─────────────────────────────┐
│ ←                           │
│ Welcome back                │
│                             │
│ Email                       │
│ ┌─────────────────────────┐ │
│ Password                    │
│ ┌──────────────────── 👁 ─┐ │
│            Forgot password? │  ← right-aligned link
│ ┌─────────────────────────┐ │
│ │        Sign In          │ │
│ └─────────────────────────┘ │
│ ───────── or ─────────      │
│ ┌─────────────────────────┐ │
│ │  🔒 Unlock with Face ID │ │  ← only if previously enabled, secondary button
│ └─────────────────────────┘ │
│  New here? Create account   │
└─────────────────────────────┘
```

## S-08 · Password Reset
Reuses S-03 (email→OTP) then a single "New password" input (S-04 pattern) → auto-login.
No unique layout needed — instruct design tool to reuse components.

---

# PART B — TAB ROOTS

---

## Tab Bar (global)

```
┌─────────────────────────────┐
│  🏠      📁     (➕)    📑     ⚙️  │
│ Home   Docs        Templates Settings
└─────────────────────────────┘
```
- Center ➕: 56px primary-filled circle, raised 8px above bar, white icon.
- Active tab: primary icon + label; inactive: ink-3. Badge dot on Settings during trial-ending.
- ➕ opens **Create Sheet** (bottom sheet):

```
┌─────────────────────────────┐
│         ────                │  ← grabber
│  📄  New Document           │  ← 56px rows, icon box left
│  📑  New Template           │
│  📁  New Folder             │
└─────────────────────────────┘
```

---

## T-01 · Home / Dashboard

```
┌─────────────────────────────┐
│ Good morning, Ravi    🔔(2) │  ← greeting 22 semibold; bell w/ badge → N-01
│ Sharma Photography · Trial  │  ← caption: business + plan chip
│─────────────────────────────│
│ ┌─────────────────────────┐ │
│ │ ◐ Setup checklist  3/6 ▸│ │  ← progress ring + text; hides when complete
│ └─────────────────────────┘ │
│ ┌──────────┐ ┌──────────┐   │
│ │ 12       │ │ ₹84,500  │   │  ← KPI cards 2×2 grid; number 32 semibold
│ │ Documents│ │ Invoiced │   │     label 13 ink-2; whole card tappable →
│ └──────────┘ └──────────┘   │     filtered Documents list
│ ┌──────────┐ ┌──────────┐   │
│ │ 3 Drafts │ │ 5 Shared │   │
│ └──────────┘ └──────────┘   │
│                             │
│ Recent documents     See all│  ← section header 15 semibold + link
│ ┌─────────────────────────┐ │
│ │📄 Quotation—Verma [Draft]│ │  ← list rows: icon box, title, template·date,
│ │📄 Invoice INV-04 [Shared]│ │     status chip right
│ │📄 Receipt—Patil  [Final] │ │  ← max 5
│ └─────────────────────────┘ │
│ Quick create                │
│ [Quotation][Invoice][Receipt]│ ← 3 pill chips, 1 tap → D-02 with template preselected
│─────────────────────────────│
│  🏠   📁   (➕)   📑   ⚙️    │
└─────────────────────────────┘
```
Empty state (new user): replace KPI grid + recents with hero card "Create your first
document" + illustration + primary CTA.

---

## T-02 · Documents (File Manager root)  — same component as D-01 Folder View

```
┌─────────────────────────────┐
│ Documents            ⊞  ⊕   │  ← large title; ⊞ grid/list toggle; ⊕ new folder
│ ┌─────────────────────────┐ │
│ │ 🔍 Search documents…    │ │
│ └─────────────────────────┘ │
│ Recents                     │
│ ▢▢ ▢▢ ▢▢ ▢▢  (h-scroll)     │  ← last-5 opened docs, thumbnail cards 96×120
│─────────────────────────────│
│ Sort: Updated ▾             │  ← inline sort control, caption
│ 📁 Sharma Wedding   3 items │  ← folders always first; chevron right
│ 📁 Corporate Shoots 8 items │
│ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  │
│ 📄 Quotation — Verma        │  ← doc rows: tinted icon box (type color),
│    Quotation · 2d ago [Draft]│    title 15, subtitle 13 ink-3, status chip
│ 📄 Invoice INV-2026-04      │
│    Invoice · 5d ago [Final] │
│─────────────────────────────│
│  🏠   📁   (➕)   📑   ⚙️    │
└─────────────────────────────┘
```
- Inside a folder (D-01): same layout + breadcrumb "Documents ▸ Sharma Wedding" replacing
  large title; no Recents row.
- Swipe right on doc row = Share (blue), swipe left = Delete (red, undo toast).
- Long-press → multi-select mode: checkboxes left, bottom action bar [Move][Delete][Export].
- ⋯ context sheet (doc): Open · Preview · Duplicate · Move · Rename · Share PDF · Delete.
- Empty state: folder illustration + "No documents yet" + [Create Document] + "New folder" link.

---

## T-03 · Templates (Library)

```
┌─────────────────────────────┐
│ Templates                   │
│ ┌─────────────────────────┐ │
│ │ 🔍 Search templates     │ │
│ └─────────────────────────┘ │
│ ┌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┐  │
│ ┆  ＋  Start from Blank   ┆  │  ← full-width dashed-border card
│ └╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘  │
│ MY TEMPLATES (2)            │  ← section header w/ purple bookmark icon
│ ┌───────────┐ ┌───────────┐ │
│ │ ▢ thumb   │ │ ▢ thumb   │ │  ← 2-col cards with LIVE page thumbnail
│ │ Royal     │ │ Premium   │ │     (cached render), name, [Custom] badge,
│ │ Quote v2  │ │ Package   │ │     ⋯ button top-right of card
│ │ [Custom]⋯ │ │ [Custom]⋯ │ │
│ └───────────┘ └───────────┘ │
│ DEFAULT — PHOTOGRAPHY (7)   │
│ ┌───────────┐ ┌───────────┐ │
│ │ ▢ thumb   │ │ ▢ thumb   │ │  ← same cards, no badge/⋯ (defaults immutable)
│ │ Quotation │ │ Agreement │ │
│ └───────────┘ └───────────┘ │
│  … (Invoice, Receipt, …)    │
│─────────────────────────────│
│  🏠   📁   (➕)   📑   ⚙️    │
└─────────────────────────────┘
```
⋯ sheet (custom): Edit · Use · Rename · Duplicate · Set default for type · Delete.
Tap any card → TP-01 Preview.

---

## T-04 · Settings Hub

```
┌─────────────────────────────┐
│ Settings                    │
│ ┌─────────────────────────┐ │
│ │ [logo] Sharma Photography│ │ ← profile header card: logo 48, name,
│ │ ravi@gmail.com         ▸│ │    email; tap → ST-01
│ └─────────────────────────┘ │
│ ACCOUNT                     │  ← group label 13 ink-3 uppercase
│ ┌─────────────────────────┐ │
│ │ 👤 Business Profile    ▸│ │  ← grouped card list, 52px rows,
│ │ 🎨 Branding & Theme    ▸│ │     icon boxes tinted, dividers inset
│ │ 📄 Document Defaults   ▸│ │
│ │ 👥 Team Members  (soon)▸│ │  ← disabled w/ "soon" chip in Phase 1
│ └─────────────────────────┘ │
│ SUBSCRIPTION                │
│ ┌─────────────────────────┐ │
│ │ 💳 Plan & Billing       │ │
│ │    Pro Trial·18d left  ▸│ │  ← value text right, warning color <7d
│ └─────────────────────────┘ │
│ DATA                        │
│ ┌─────────────────────────┐ │
│ │ 🗄 Data & Backup       ▸│ │
│ │ 🔒 Security            ▸│ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ❓ Help & About        ▸│ │
│ │ ↪ Sign Out              │ │  ← danger color text
│ └─────────────────────────┘ │
│─────────────────────────────│
│  🏠   📁   (➕)   📑   ⚙️    │
└─────────────────────────────┘
```

---

# PART C — DOCUMENTS MODULE

---

## D-02 · Document Creation Wizard (template picker)

```
┌─────────────────────────────┐
│ ✕  New Document             │
│ ┌─────────────────────────┐ │
│ │ 🔍 Search templates     │ │
│ └─────────────────────────┘ │
│ [All][Quotation][Invoice][…]│  ← filter chips, h-scroll
│ RECENTLY USED               │
│ ▢▢ ▢▢ ▢▢   (h-scroll)       │  ← thumbnail cards; 1 tap = select
│ MY TEMPLATES                │
│ ▢▢ ▢▢                       │
│ DEFAULT TEMPLATES           │
│ ▢▢ ▢▢ ▢▢ ▢▢                 │
│─────────────────────────────│
│ Save in: 📁 Sharma Wedding ▾│  ← destination row, defaults to last-used;
│ ┌─────────────────────────┐ │     tap → folder picker sheet w/ "New folder"
│ │   Create Document       │ │  ← primary, enabled on selection → D-03
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

---

## D-03 · Document Editor

```
┌─────────────────────────────┐
│ ‹ Back   Quotation    ⋯     │  ← ⋯: Mark Final · Save as Template · Doc Info
│   Saved ✓ 2s ago            │  ← auto-save status line, caption ink-3
│ [Client][Package][Totals][Terms]│ ← sticky section chip bar, h-scroll,
│─────────────────────────────│    active chip primary; tap scrolls to section
│ ┌─────────────────────────┐ │
│ │ ● Client Information    │ │  ← section card (POC pattern): colored dot,
│ │ Client Name *           │ │     title, remove ✕ if removable
│ │ ┌─────────────────────┐ │ │
│ │ │ Verma Family        │ │ │  ← labeled inputs, surface-2 fill
│ │ └─────────────────────┘ │ │
│ │ Wedding Date            │ │
│ │ ┌─────────────────────┐ │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ● Selected Package      │ │
│ │ #1            🗑        │ │  ← table row card: row number + delete
│ │  Description            │ │
│ │  ┌────────────────────┐ │ │
│ │  Qty      Rate    Amount│ │  ← short cols in one row
│ │  ┌────┐ ┌──────┐ ┌────┐ │ │
│ │ ╌╌ ＋ Add Row ╌╌        │ │  ← dashed add-row button
│ │ Subtotal   ₹ 72,000 ⚙  │ │  ← computed totals row; ⚙ = manual override
│ └─────────────────────────┘ │
│  … more sections …          │
│─────────────────────────────│
│ [Save]  [Preview & Export ▸]│  ← bottom bar: secondary + primary
└─────────────────────────────┘
```
Validation: pressing Preview with empty required fields → sheet "3 required fields are
empty — [Fill them] [Preview anyway]".

---

## D-04 · Preview & Export

```
┌─────────────────────────────┐
│ ‹ Back   Preview      ⋯     │
│ Verma Family · Quotation    │  ← doc meta strip
│ ┌─────────────────────────┐ │
│ │                         │ │
│ │   RENDERED DOCUMENT     │ │  ← WebView, white page on bg, card shadow,
│ │   (royal theme, full    │ │     pinch zoom, vertical scroll
│ │    fidelity)            │ │
│ │                         │ │
│ │       Page 1 of 3       │ │  ← floating pill bottom-center of viewport
│ └─────────────────────────┘ │
│─────────────────────────────│
│ [✎ Edit][🖨 Print][⬆ Export PDF]│ ← bottom bar; Export = primary (wider)
└─────────────────────────────┘
```
Export → spinner-in-button → **D-05 Share Sheet**:

```
┌─────────────────────────────┐
│         ────                │
│ ✓ PDF ready                 │
│ Quotation — Verma.pdf · 3pg │
│ ┌─────┐┌─────┐┌─────┐┌─────┐│
│ │ 💬  ││ ✉  ││ ⬇  ││ ⋯  ││  ← WhatsApp · Email · Save · More(system share)
│ └─────┘└─────┘└─────┘└─────┘│
└─────────────────────────────┘
```

---

## D-06 · Document Info

```
┌─────────────────────────────┐
│ ‹ Back   Document Info      │
│ ┌─────────────────────────┐ │
│ │ 📄 Quotation — Verma    │ │  ← header card: icon, name, [Shared] chip,
│ │ Q-2026-012 · [Shared]   │ │     doc number
│ └─────────────────────────┘ │
│ DETAILS                     │
│ │ Folder    Sharma Wedding ▸│
│ │ Template  Royal Quote v2  │
│ │ Created   02 Jun 2026     │
│ TIMELINE                    │
│ │ ● Created        02 Jun   │  ← vertical timeline, dots + lines
│ │ ● Edited         03 Jun   │
│ │ ● Exported PDF   05 Jun   │
│ EXPORTS (2)                 │
│ │ 📎 Quotation—Verma.pdf    │  ← rows with re-share button right
│ │    05 Jun · 240 KB    ⬆  │
│ ┌─────────────────────────┐ │
│ │     Delete Document     │ │  ← danger, outlined, isolated at bottom
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

---

# PART D — TEMPLATES MODULE

---

## TP-01 · Template Preview

```
┌─────────────────────────────┐
│ ‹ Back   Royal Quote v2     │
│ Quotation · ~2 pages ·      │  ← meta strip, caption
│ edited 3d ago               │
│ ┌─────────────────────────┐ │
│ │                         │ │
│ │   FULL RENDER WITH      │ │  ← sample data ("Aarav & Priya"),
│ │   SAMPLE DATA           │ │     scrollable, zoomable
│ │                         │ │
│ └─────────────────────────┘ │
│─────────────────────────────│
│ [Customise]  [Use Template▸]│  ← secondary + primary sticky bar
└─────────────────────────────┘
```
"Customise" on a default template forks → TP-02 (copy lands in My Templates on save).

---

## TP-02 · Template Editor — MODE 1: ✎ Fields (default)

```
┌─────────────────────────────┐
│ ✕   Royal Quote v2 ✎ [Save▾]│  ← name tap-to-rename; Save menu:
│─────────────────────────────│     Save · Save as Copy · Set as default
│ ┌─────────────────────────┐ │
│ │ ≡ ● Header & Logo   👁  │ │  ← business identity block: drag handle,
│ │   [logo] Studio name…  ▸│ │     eye=visibility toggle, tap to expand
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ≡ ● Client Info    👁 ✕ │ │  ← section card: drag ≡, eye, delete ✕
│ │  Client Name   text   ✎ │ │  ← field rows: label, type chip, edit
│ │  Wedding Date  date   ✎ │ │     tap field → field-editor sheet:
│ │  ＋ Add Field           │ │     (label, type picker, required, default)
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ≡ ● Package (table) 👁 ✕│ │
│ │  Columns: Desc·Qty·Rate·Amt ✎│ ← column editor + default rows editor
│ │  5 default rows        ▸│ │
│ └─────────────────────────┘ │
│ ╌╌╌ ＋ Add Section ╌╌╌      │  ← opens block-type sheet:
│                             │    [Info card][Table][Terms][Text][Signature][Checklist]
│─────────────────────────────│
│ [✎ Fields] [🎨 Theme] [👁 Preview]│ ← bottom mode tabs, Fields active
└─────────────────────────────┘
```

## TP-02 · MODE 2: 🎨 Theme

```
┌─────────────────────────────┐
│ ✕   Royal Quote v2   [Save▾]│
│ ┌─────────────────────────┐ │
│ │   LIVE MINI PREVIEW     │ │  ← scaled page render (40% height),
│ │   (updates instantly)   │ │     updates on every change
│ └─────────────────────────┘ │
│ THEMES                      │
│ ◉Royal ○Ivory ○Slate ○Mid…  │  ← h-scroll preset cards w/ thumbnails,
│                             │     selected = primary ring
│ ▾ Colors                    │  ← accordions:
│   Primary  [■#6E1423]       │     color swatch rows → picker sheet,
│   Accent   [■#C5A059]       │     contrast warning ⚠ if AA fails
│ ▸ Fonts                     │  ← curated pairs list (radio rows)
│ ▸ Page & Borders            │  ← border style: royal/line/none; ornaments
│ ▸ Header style              │  ← monogram/logo/minimal (segmented)
│ ▸ Footer                    │  ← footer text, blessing line, motif
│─────────────────────────────│
│ [✎ Fields] [🎨 Theme] [👁 Preview]│
└─────────────────────────────┘
```

## TP-02 · MODE 3: 👁 Preview
Full-screen render (TP-01 layout, no action bar) + toggle top-right:
`[Sample data ⇄ Empty]`. Bottom mode tabs remain.

---

## TP-03 · Theme Gallery (also reachable from ST-02)
Grid of 6 preset cards (2-col), each a full mini page render + name. Tap → applies in
context / sets default. Selected card: primary ring + ✓.

---

# PART E — DASHBOARD EXTRAS & SETTINGS DETAIL

---

## N-01 · Notifications

```
┌─────────────────────────────┐
│ ‹ Back  Notifications  Clear│
│ TODAY                       │
│ │⏰ Trial ends in 7 days    │  ← icon box, title 15, caption time,
│ │   See plans ▸       2h    │     unread = primary dot left
│ │📄 Draft "Verma" untouched │
│ │   for 7 days        9h    │
│ EARLIER                     │
│ │✓ PDF exported · Invoice…  │
│ Empty: 🔔 illustration +    │
│ "You're all caught up"      │
└─────────────────────────────┘
```

## ST-01 · Business Profile
Single-column form (S-05 fields, all visible): logo row (64px circle + "Change" link),
business name, owner, phone, email, address, city, GST, PAN, website, Instagram.
[Save] sticky bottom. Note under header: *"Used to auto-fill your documents."*

## ST-02 · Branding & Theme

```
┌─────────────────────────────┐
│ ‹ Back  Branding            │
│ ┌─────────────────────────┐ │
│ │      [LOGO 96px]        │ │  ← centered, "Change logo" link;
│ │   ◇ monogram fallback   │ │     auto-monogram preview if none
│ └─────────────────────────┘ │
│ Brand color   [■ #6E1423 ▾] │  ← swatch row → color picker sheet
│ Default theme               │
│ ◉Royal ○Ivory ○Slate …      │  ← preset h-scroll (TP-03 component)
│ ┌─────────────────────────┐ │
│ │ "My Brand" preview card │ │  ← mini render using logo+color
│ └─────────────────────────┘ │
│ Signature image    [Add ▸]  │  ← draw or photograph
└─────────────────────────────┘
```

## ST-03 · Document Defaults

```
┌─────────────────────────────┐
│ ‹ Back  Document Defaults   │
│ NUMBERING                   │
│ │ Quotation  Q-2026-013   ▸│  ← rows per doc type showing next number;
│ │ Invoice    INV-2026-005 ▸│     tap → sheet: prefix, year toggle,
│ │ Receipt    RCT-2026-021 ▸│     next number, padding + live preview
│ TAX                         │
│ │ GST rate          18% ▾  │
│ │ Show GSTIN          ◉    │  ← toggle
│ │ SAC code        998387   │
│ FORMAT                      │
│ │ Currency        ₹ INR ▾  │
│ │ Date format DD/MM/YYYY ▾ │
│ T&C BANK                    │
│ │ 📋 Standard Terms (5)   ▸│  ← saved term-sets, editable lists
│ │ ＋ New term set           │
└─────────────────────────────┘
```

## ST-05 / P-01 · Plans & Billing

```
┌─────────────────────────────┐
│ ‹ Back  Plan & Billing      │
│ ┌─────────────────────────┐ │
│ │ PRO TRIAL  ◔ 18 days left│ │ ← current plan card w/ progress ring
│ └─────────────────────────┘ │
│ USAGE THIS MONTH            │
│ │ Documents      12 / ∞    │  ← meter bars
│ │ Custom templates 2 / ∞   │
│ │ Storage      84MB / 1GB  │
│ ┌────────┐┏━━━━━━━━┓┌──────┐│
│ │Starter ┃┃ PRO ⭐ ┃│Busin.││ ← 3 plan columns, Pro highlighted
│ │ ₹299   ┃┃ ₹699   ┃│₹1499 ││    (border + "Recommended" ribbon)
│ │ 50 docs┃┃ Unlim. ┃│Teams ││
│ └────────┘┗━━━━━━━━┛└──────┘│
│ ┌─────────────────────────┐ │
│ │   Upgrade to Pro        │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

## ST-06 · Data & Backup
Rows: Export all data (ZIP) · Local backup · Restore from backup · Storage used (with
"Clear exported PDFs" action) · Trash (Phase 2). Each row icon + chevron.

## ST-07 · Security
Rows: Change password ▸ · App lock (Face ID) toggle · Active sessions (Phase 2).

## ST-08 · Help & About
Rows: Contact support · WhatsApp us · Rate the app · Terms · Privacy · Version 1.0.0.

---

# PART F — SHARED PATTERNS (reference for the design tool)

| Pattern | Spec |
|---|---|
| **Folder picker sheet** | Bottom sheet, folder tree list, "＋ New folder" first row, used by D-02/Move |
| **Confirm destructive** | Alert: specific title ("Delete 'Sharma Wedding' and 3 documents?"), [Cancel][Delete-red] |
| **Undo toast** | Bottom, surface-inverse, "Document deleted · Undo", 5s |
| **Context menu (⋯)** | Bottom sheet, 56px rows, destructive last + red, Cancel below |
| **Rename dialog** | Centered modal card, single input, [Cancel][Save] |
| **Search results** | Grouped "Folders / Documents / Templates", highlight matched text |
| **Skeletons** | Dashboard: KPI-card shapes; lists: 3 row shapes; thumbnails: shimmer rect |
| **Offline chip** | Quiet "⚡ Offline — changes saved locally" pill under navbar (Phase 2) |

---

# PART G — PROMPTING NOTES FOR DESIGN TOOLS (Stitch / Claude)

When generating designs, prompt screen-by-screen with this recipe:

```
Design a mobile app screen (375×812, iOS-style) for "DocCraft", a document
manager for photographers.

STYLE: Soft minimalism. Background #F5F6F8, white cards radius 14, primary
#2F5AF3, text #16181D, font Plus Jakarta Sans. Bottom tab bar with raised
center + button. Status chips: draft gray, final green, shared blue.

SCREEN: [paste the wireframe block + notes for one screen from this file]

RULES: one primary button max, 16px gutters, 44px touch targets, labels above
inputs, list rows 56-72px with icon boxes, no purple gradients.
```

Generation order (builds a consistent kit fastest):
1. T-01 Dashboard (establishes cards, chips, tab bar)
2. T-02 Documents (rows, folders, search)
3. D-03 Editor (forms, tables)
4. TP-02 all 3 modes (the flagship)
5. T-03 / T-04 roots, then D-04/D-05/TP-01
6. Auth set S-01…S-07 (reuses inputs/buttons)
7. Settings details ST-01…ST-08, N-01, P-01
```
