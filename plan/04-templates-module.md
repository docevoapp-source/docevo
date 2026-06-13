# 04 — Templates Module & Template Editor

The heart of the product. A template is **structured data, not HTML**: an ordered list of
sections, each holding typed fields/blocks, plus a theme. The HTML/PDF renderer consumes
this structure — so "everything editable" is guaranteed by design, never by patching
hardcoded markup. *(The POC already proved this model: sections → fields → table rows →
HTML generator.)*

---

## 1. T-03 — Template Library

```
┌──────────────────────────────────┐
│ Templates                        │
│ [🔍 Search templates]            │
│ [＋ Start from Blank]            │  ← full-width dashed card
│──────────────────────────────────│
│ MY TEMPLATES (4)                 │
│  ▢ Royal Quote v2   [Custom] ⋯  │
│  ▢ Premium Package  [Custom] ⋯  │
│──────────────────────────────────│
│ DEFAULT TEMPLATES — Photography  │
│  ▢ Quotation   ▢ Agreement       │
│  ▢ Invoice     ▢ Receipt   …    │
└──────────────────────────────────┘
```

- Cards show a **live mini-thumbnail** of the rendered first page (cached image,
  regenerated on save) — not just an icon. Users pick documents visually.
- **Tap default template →** TP-01 Preview with `[Use Template]` `[Customise]`.
  (Tap ≠ edit for defaults: most taps mean "make a document", not "redesign".)
- **Tap my template →** TP-01 Preview, same two actions.
- **⋯ on my template:** Edit, Use, Rename, Duplicate, Set as default for type, Delete.
- **Defaults are immutable** — "Customise" always forks a copy into My Templates.
  Users can never break the factory templates; "reset to default" is therefore free.
- **Start from Blank →** TP-02 with one empty section + the brand theme applied.

---

## 2. TP-01 — Template Preview

- Full-screen rendered preview (sample data, "John & Priya" style placeholders).
- Sticky bottom bar: `[Use Template]` (primary) · `[Customise]` (secondary).
- Meta strip: type, page estimate, last edited (for custom).

---

## 3. TP-02 — Template Editor (the flagship screen)

### Layout

```
┌──────────────────────────────────┐
│ ✕   Royal Quote v2        [Save]│  ← navbar: close, name (tap to rename), save
│──────────────────────────────────│
│                                  │
│   MODE CONTENT AREA              │
│   (Fields / Theme / Preview)     │
│                                  │
│──────────────────────────────────│
│  [✎ Fields]  [🎨 Theme]  [👁 Preview]  │  ← bottom mode tabs
└──────────────────────────────────┘
```

Save lives in the **navbar** (always reachable), not as a fourth bottom tab — a tab
that triggers an action instead of showing a view breaks the tab metaphor. Save button
opens a small menu: **Save** / **Save as Copy** / **Save & set as default for type**.

### Mode 1 — ✎ Fields (default)

Everything from the POC editor, plus structural editing:

- **Section list** as cards, each with: drag-handle (long-press reorder), title
  (tap-to-rename), visibility toggle (eye — hide without delete), delete (if removable).
- **＋ Add Section** → sheet: *Info card* (label/value grid) · *Table* · *Terms list* ·
  *Text block* · *Signature row* · *Checklist* — the 6 block types that compose every
  document in the system.
- **Inside a section:** add/remove/reorder fields; per-field: label, type (text, date,
  money, phone, email, multiline, choice+options, number), required toggle, default value.
- **Table fields:** edit columns (add/remove/rename, type, width) AND default rows
  (the POC's row editor).
- **Logo & header block:** business identity block at top — toggle logo, choose
  monogram/logo, edit studio name/tagline/contact line (pulled from Settings by default,
  overridable per template).

### Mode 2 — 🎨 Theme

Two-level system: **Theme presets** + **overrides**.

- **Preset gallery (TP-03):** horizontally scrollable cards with live thumbnails —
  *Royal Maroon & Gold* (current POC look), *Ivory Minimal*, *Slate Professional*,
  *Botanical*, *Midnight Luxury*, *Festive*. A preset = palette + font pair + border
  style + header style + table style.
- **Overrides** (accordion under the gallery):
  - Colors: primary, accent, background (color swatch picker; auto contrast-check —
    warn if text fails 4.5:1)
  - Fonts: heading + body from a curated pairing list (not free-for-all font soup)
  - Page: border style (royal gradient / thin line / none), corner ornaments on/off
  - Header: monogram shape, alignment, contact-line on/off
  - Footer: running footer text, blessing line, motif
- Changes render live on a scaled-down page preview at the top of this mode.
- **Brand theme:** ST-02 Branding defines the tenant's default theme; new templates
  inherit it.

### Mode 3 — 👁 Preview

- Full render with sample data, page count, exactly the export pipeline (WYSIWYG —
  one renderer for preview and PDF, already true in POC).
- Toggle: sample data ↔ empty (to check placeholder appearance).

### Saving rules

- **Save** on a customised default → forces "Save as Copy" into My Templates (defaults
  immutable).
- **Save as Copy** → name dialog (pre-filled "Name (Copy)").
- Templates live in the Templates library — **not** in document folders. Folders organise
  *documents*; mixing templates into folders (rough plan idea) conflates blueprint with
  instance and confuses search. A "type" filter covers template organisation needs.
- Auto-save to a draft slot every 10 s; closing with unsaved changes prompts
  Keep editing / Discard / Save.

---

## 4. Template Data Shape (extends POC types)

```ts
interface Template {
  id: string; tenantId: string;
  name: string; subtitle: string; icon: string;
  docType: 'quotation'|'agreement'|'invoice'|'receipt'|'checklist'|'challan'|'feedback'|'custom';
  source: 'default'|'custom'|'blank';
  baseTemplateId?: string;          // fork lineage
  industryPackId?: string;
  theme: ThemeConfig;               // NEW — preset id + overrides
  sections: TemplateSection[];      // ordered; block types below
  numberingKey?: string;            // e.g. 'INV' → uses tenant sequence
  thumbnailUri?: string;            // cached preview image
  createdAt: string; updatedAt: string;
}

type SectionBlockType = 'info-card'|'table'|'terms-list'|'text-block'|'signature-row'|'checklist';

interface ThemeConfig {
  presetId: string;                 // 'royal-maroon' | 'ivory-minimal' | ...
  overrides?: {
    primary?: string; accent?: string; background?: string;
    headingFont?: string; bodyFont?: string;
    borderStyle?: 'royal'|'line'|'none';
    headerStyle?: 'monogram'|'logo'|'minimal';
    footerText?: string; blessingLine?: string;
  };
}
```

**Renderer change required:** the POC's 7 per-template HTML generators become **one
generic block renderer** — it walks `sections[]`, renders each block type with the
theme tokens. Default templates become pure data (a pack JSON). This is the single
biggest refactor on the path from POC to product, and it's what makes blank templates
and new industry packs possible without code changes.
