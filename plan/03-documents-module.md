# 03 — Documents Module (File Manager + Document Lifecycle)

---

## 1. Concept

The Documents tab is a **file manager scoped to generated documents** — not a generic
Dropbox clone. Every item is either a **Folder** or a **Document** (a filled template
instance). PDFs are *exports of* a document, listed under the document, not loose files.

> **Decision:** folders nest, but UI encourages shallow structure (breadcrumb collapses
> beyond 3 levels). Typical mental model: one folder per client/event.

---

## 2. T-02 / D-01 — File Manager Screen

```
┌──────────────────────────────────┐
│ Documents                    ⊕   │  ← large title + new-folder icon
│ [🔍 Search documents & folders ] │
│ Recents ▸  ▢▢▢▢ (horizontal row) │  ← last 5 opened docs, thumbnail cards
│──────────────────────────────────│
│ 📁 Sharma Wedding      3 items ▸ │
│ 📁 Corporate Shoots    8 items ▸ │
│ 📄 Quotation — Verma   [Draft]   │
│ 📄 Invoice INV-2026-04 [Final]   │
│ 📄 Receipt — Patil     [Shared]  │
└──────────────────────────────────┘
```

- **Layout:** list default; grid toggle persisted. Folders always sort above documents.
- **Sort:** Updated (default) / Name / Created / Type.
- **Search:** filters live across all folders; results grouped "Folders / Documents";
  searches client name, doc number, template name.
- **Item rows:** icon (template-type colored), title (client name or doc number),
  subtitle (template name · date), status chip.
- **Long-press / ⋯ menu — Folder:** Rename, Move, Delete (must be empty or confirm
  cascade), Color tag.
- **Long-press / ⋯ menu — Document:** Open, Preview, Duplicate, Move, Rename,
  Share PDF, Delete.
- **Swipe actions (list mode):** right-swipe = Share, left-swipe = Delete (with undo toast).
- **Multi-select mode:** long-press enters selection → Move / Delete / Export batch.
- **Empty state:** illustration + "Create your first document" CTA + "New folder" link.

---

## 3. Document Lifecycle

```
DRAFT ──save──► FINAL ──export/share──► SHARED ──(Ph.3 client action)──► APPROVED / SIGNED
  ▲                │
  └──── edit ◄─────┘   (editing a FINAL doc → confirm: "Edit will create rev 2" Ph.2+; MVP: simple re-edit)
```

| Status | Meaning | Chip color |
|---|---|---|
| Draft | Being edited, auto-saved | Gray |
| Final | Marked done by user | Green |
| Shared | PDF exported / link sent | Blue |
| Approved / Signed | Client acted (Phase 3) | Purple |

MVP keeps transitions loose (status is informational, never blocking). Auto-set:
export → Shared; manual "Mark as Final" in editor's ⋯ menu.

---

## 4. D-02 — Document Creation Wizard

**Step 1 — Pick a template** (bottom-sheet or full screen):
- "Recently used" row first (J2 journey: 1 tap for repeat work).
- Then **My Templates**, then **Default Templates** (same data as Templates tab,
  presented for *use*, not management).
- Search + filter chips by document type (Quotation / Invoice / …).

**Step 2 — Destination (inline, skippable):**
- "Save in: [Last used folder ▾]" — defaults to last folder used; tap to change or
  create new. Never a blocking full screen.

**Step 3 → opens D-03 Document Editor** pre-filled with:
- Template's default rows/values
- Business fields auto-injected from Settings (name, logo, GST, phone, bank details)
- Auto-numbering: next number from the doc-type sequence (`INV-2026-005`) — Settings ST-03

---

## 5. D-03 — Document Editor

*(The current POC EditorScreen evolves into this — section cards, field types, dynamic
table rows, add/remove rows, removable sections all stay.)*

Additions over POC:
- **Auto-save** every 10 s + on blur → status Draft (kill the "did I save?" anxiety).
- **Sticky section navigator:** horizontal chip bar under the navbar (Client · Package ·
  Totals · Terms …) — tap scrolls to section. Long forms need wayfinding.
- **Computed fields:** amount columns + Subtotal/GST/Total auto-calculate with manual
  override toggle ("✎ edited manually" indicator). Photographers shouldn't need a calculator.
- **Field validation:** required-field markers; Preview warns on empties ("3 required
  fields empty — Preview anyway?") but never blocks.
- **Client picker (Phase 2):** typing a client name offers autocomplete from previous
  documents; selecting fills contact fields.
- Bottom bar: **[Preview & Export]** primary · [Save] secondary · ⋯ (Mark Final,
  Save as Template, Document Info).

---

## 6. D-04 — Preview & Export

*(Current POC PreviewScreen + upgrades.)*

- Full-fidelity WebView render (same HTML as PDF — N-page dynamic flow already solved
  via fixed-position borders + natural page flow).
- Page indicator ("Page 1 of 3") derived from rendered height.
- Actions: **Export PDF** (primary) · Print · Edit · ⋯ (Rename file, Document Info).
- Export writes an `exported_files` record; D-06 lists all exports of the doc.
- **D-05 Share Sheet** after export: WhatsApp (deep-link with file) · Email · System
  share · Save to device. Phase 3 adds **Share as Link** (web view + approve/sign).

---

## 7. D-06 — Document Info

- Status + timeline (Created → edited → exported → shared, with timestamps).
- Linked folder, template origin ("Created from: Royal Quotation v2").
- Exports list (filename, date, re-share button).
- Danger zone: Delete document.

---

## 8. Edge Cases & Rules

- **Delete folder with contents:** confirm sheet shows count ("Delete 'Sharma Wedding'
  and 3 documents inside? This cannot be undone."). Documents are soft-deleted
  (30-day trash, ST-06) — Phase 2; MVP hard-deletes with a 5 s undo toast.
- **Duplicate document:** copies sections + bumps doc number; name = "Copy of …".
- **Move:** folder picker sheet with "New folder" inline.
- **Template deleted later:** documents keep their own copy of sections + a
  `htmlGenerator` reference — rendering never breaks (already true in POC schema).
- **Storage pressure:** exported PDFs can be purged (re-exportable anytime); show
  storage usage in ST-06.
