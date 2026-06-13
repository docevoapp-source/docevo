# 07 — Design System

Two distinct visual worlds, deliberately decoupled:

1. **App UI** — the tool chrome (tabs, lists, editors). Calm, neutral, fast.
2. **Document themes** — the artifacts users produce (royal maroon & gold, etc.).
   Expressive, branded, owned by the *tenant*, applied only inside previews/PDFs.

The app must never visually compete with the user's documents.

---

## 1. App UI Style

**Direction: Soft Minimalism** (data-heavy productivity app → calm surfaces, clear
hierarchy, restrained accent). Keeps the iOS-flavored feel of the POC but tokenized
and brandable.

### Color tokens

```
--bg:            #F5F6F8   (app background — slightly warmer than iOS gray)
--surface:       #FFFFFF   (cards, sheets)
--surface-2:     #EEF0F3   (inputs, secondary chips)
--ink:           #16181D   (primary text)
--ink-2:         #5C6470   (secondary text)
--ink-3:         #9AA1AB   (placeholders, disabled)
--border:        #E3E6EA

--primary:       #2F5AF3   (actions, active tab, links)  — own the blue, not Apple's
--primary-soft:  #E8EDFE   (selected backgrounds, badges)
--success:       #1F9D61   --warning: #D97C0B   --danger: #DE3B3B
--accent-custom: #6C5CE7   (custom-template identity, purple family from POC)

Status chips: draft #8E95A0 · final #1F9D61 · shared #2F5AF3 · signed #6C5CE7
```
All pairings pass WCAG AA (4.5:1 body, 3:1 large/UI). Dark mode: Phase 2, via tokens
(not inverted — desaturated surfaces #121417/#1C1F24).

### Typography

- **Plus Jakarta Sans** (app-wide; distinctive but quiet, excellent at small sizes).
- Scale: 28/22/17/15/13/11 — LargeTitle, Title, Body-strong, Body, Caption, Micro.
- Body 15–17 px, line-height 1.45; numbers in KPI cards 32 px semibold, tabular-nums.

### Spacing, shape, elevation

- 4-pt spacing scale (4/8/12/16/24/32/48). Screen gutter 16.
- Radius: inputs & chips 10 · cards 14 · sheets 20 (top) · pills 999.
- Elevation: cards shadow-sm (y1 b4 4%); sheets/modals shadow-lg. Borders > shadows
  for separation on Android.

### Core components

| Component | Spec |
|---|---|
| Bottom tab bar | 5 slots, center Create button raised 8 px, primary-filled circle 56 px |
| Navbar | Large-title pattern on tab roots; inline title + back on pushed screens |
| List row | 56–72 px, icon box 40 px (10 radius, type-tinted bg), chevron / chip right |
| Card | surface, radius 14, padding 16 |
| Status chip | 11 px semibold, tinted bg @12%, 999 radius |
| Primary button | 50 px, radius 12, primary fill; one per screen |
| Secondary button | surface + 1 px primary border |
| Bottom sheet | grabber, 20 radius top, actions ≥ 44 px rows |
| Input | surface-2 fill, 1 px border, focus ring primary @ 2 px, label above |
| Empty state | 96 px illustration, title, one-line help, primary CTA |
| Skeleton | shimmer blocks matching real layout |
| Toast | bottom, 3.5 s, optional Undo |

### Motion

- Micro-interactions 150–200 ms ease-out (press scale 0.97, chip select).
- Screen transitions: native stack defaults; sheets 300 ms spring (damping 0.85).
- List entrance: stagger 40 ms, first 8 items only.
- Respect `prefers-reduced-motion` / Android "remove animations".

### Accessibility

- Touch targets ≥ 44 pt; destructive actions never adjacent to primary.
- Color never sole carrier (status chips have text, not just color).
- Dynamic type supported one notch up without breakage; icons + labels in tab bar.

---

## 2. Document Theme System

A theme = design tokens consumed by the one generic renderer (`06-data-model.md` §6).

```ts
interface ThemeTokens {
  primary: string; primaryDeep: string; accent: string;
  bgPage: string; bgSoft: string; ink: string; muted: string;
  headingFont: string; bodyFont: string;          // curated pairs only
  borderStyle: 'royal'|'line'|'none';
  headerStyle: 'monogram'|'logo'|'minimal';
  tableStyle: 'filled'|'lined';
  motif: string;                                   // '✦' etc.
}
```

### Launch presets (6)

| Preset | Palette | Fonts | Personality |
|---|---|---|---|
| **Royal Maroon & Gold** | #6E1423 / #C5A059 / ivory | Cormorant Garamond + Poppins | The POC look — Indian wedding flagship |
| Ivory Minimal | charcoal / #B9A47C / white | Fraunces + Inter | Understated premium |
| Slate Professional | #1E293B / #3B82F6 / white | Sora + Source Sans 3 | Corporate, B2B events |
| Botanical | #2D5A3D / #C9A227 / cream | Cormorant + Raleway | Outdoor, natural |
| Midnight Luxury | #0F1222 / #D4AF37 / dark | Cinzel + Montserrat | High-end, reception |
| Festive | #B3261E / #F2B705 / warm ivory | Yatra-adjacent + Poppins | Celebratory, colorful |

Rules: every preset ships print-tested (color-adjust exact, A4, N-page chrome);
font pairs are curated (no free-font chaos); contrast-checked for body text on page bg.

### Brand integration

- ST-02 Branding: logo + brand color → generates a "**My Brand**" preset (brand color
  mapped to primary, auto-derived deep/soft shades, default font pair).
- New templates inherit My Brand if set, else the pack's signature preset.

---

## 3. Iconography & Illustration

- Ionicons (already in POC) for UI; document-type icons get tinted icon-boxes
  (quotation maroon, invoice gold, receipt green, … — POC colors kept).
- Empty-state illustrations: single style set, line-based, 2 colors (ink-3 + primary),
  one per module (documents, templates, notifications, search-no-results).
