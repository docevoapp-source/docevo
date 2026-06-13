# How Templates Are Stored on the Server

---

## Two Tables, Two Purposes

```
┌───────────────────────────────────┐
│  template_definitions             │  ← ADMIN MANAGED (global, read-only)
│  "The master blueprints"          │
│                                   │
│  Photography pack has 7:          │
│  - Quotation                      │
│  - Agreement                      │
│  - Invoice                        │
│  - Receipt                        │
│  - Shot List                      │
│  - Challan                        │
│  - Feedback                       │
│                                   │
│  Catering pack has 7:             │
│  - Menu Quotation                 │
│  - Order Confirmation             │
│  - Invoice                        │
│  - ... etc                        │
└───────────┬───────────────────────┘
            │
            │  user signs up → picks "Photography"
            │  → fork_pack_templates() copies all 7
            │
            ▼
┌───────────────────────────────────┐
│  templates                        │  ← PER-TENANT (user can edit)
│  "The user's working copies"      │
│                                   │
│  Sharma Photography has:          │
│  - Quotation      (default-fork)  │  ← forked from Photography pack
│  - Agreement      (default-fork)  │
│  - Invoice        (default-fork)  │
│  - Receipt        (default-fork)  │
│  - Shot List      (default-fork)  │
│  - Challan        (default-fork)  │
│  - Feedback       (default-fork)  │
│  - Royal Quote v2 (custom)        │  ← user created this
│  - Premium Pack   (custom)        │  ← user created this
└───────────────────────────────────┘
```

---

## What's Inside sections_json

Every template (both `template_definitions` and `templates`) stores its content as a JSON array of sections. Each section has typed fields/blocks.

### Real Example: Photography Quotation Template

```json
[
  {
    "id": "sec-header",
    "title": "Client Information",
    "type": "info-card",
    "fields": [
      { "id": "f1", "label": "Client Name", "type": "text", "value": "", "required": true },
      { "id": "f2", "label": "Wedding Date", "type": "date", "value": "", "required": true },
      { "id": "f3", "label": "Venue", "type": "text", "value": "", "required": false },
      { "id": "f4", "label": "Phone", "type": "phone", "value": "", "required": true },
      { "id": "f5", "label": "Email", "type": "email", "value": "", "required": false }
    ]
  },
  {
    "id": "sec-packages",
    "title": "Photography Packages",
    "type": "table",
    "columns": [
      { "id": "c1", "label": "Service", "type": "text", "width": "50%" },
      { "id": "c2", "label": "Duration", "type": "text", "width": "20%" },
      { "id": "c3", "label": "Amount", "type": "money", "width": "30%" }
    ],
    "rows": [
      { "c1": "Pre-Wedding Shoot", "c2": "1 Day", "c3": "25000" },
      { "c1": "Wedding Day Coverage", "c2": "Full Day", "c3": "50000" },
      { "c1": "Album (60 pages)", "c2": "", "c3": "15000" }
    ]
  },
  {
    "id": "sec-totals",
    "title": "Totals",
    "type": "info-card",
    "fields": [
      { "id": "f6", "label": "Subtotal", "type": "money", "value": "90000", "computed": true },
      { "id": "f7", "label": "GST (18%)", "type": "money", "value": "16200", "computed": true },
      { "id": "f8", "label": "Grand Total", "type": "money", "value": "106200", "computed": true }
    ]
  },
  {
    "id": "sec-terms",
    "title": "Terms & Conditions",
    "type": "terms-list",
    "terms": [
      { "title": "Advance", "body": "50% advance required to confirm booking." },
      { "title": "Cancellation", "body": "Cancellation within 7 days: 75% refund." },
      { "title": "Delivery", "body": "Photos delivered within 30 working days." }
    ]
  },
  {
    "id": "sec-signature",
    "title": "Authorization",
    "type": "signature-row",
    "fields": [
      { "id": "f9", "label": "Studio Signature", "type": "signature", "value": "" },
      { "id": "f10", "label": "Client Signature", "type": "signature", "value": "" }
    ]
  }
]
```

### Section Block Types

| Type | What It Renders | Example |
|---|---|---|
| `info-card` | Label-value grid | Client name, date, venue |
| `table` | Rows with columns | Package items, line items |
| `terms-list` | Numbered T&C list | Cancellation policy, delivery terms |
| `text-block` | Free-form text | Notes, special instructions |
| `signature-row` | Signature placeholders | Studio + Client signatures |
| `checklist` | Checkbox list | Shot list items |

---

## What's Inside theme_json

```json
{
  "presetId": "royal-maroon",
  "overrides": {
    "primary": "#8B1A2B",
    "accent": "#D4A574",
    "bgPage": "#FFFDF8",
    "bgSoft": "#FFF8F0",
    "headingFont": "Playfair Display",
    "bodyFont": "Inter",
    "borderStyle": "royal",
    "tableStyle": "striped",
    "headerStyle": "monogram",
    "motif": "floral-corner"
  }
}
```

---

## How It Works End-to-End

### During Signup
```
1. User opens app → IndustrySelect screen
2. App fetches:  SELECT * FROM industry_packs WHERE is_active = true ORDER BY sort_order
3. User taps "Photography" (id: uuid-123)
4. App creates tenant with industry_pack_id = uuid-123
5. App calls:    SELECT fork_pack_templates(tenant_id, uuid-123)
6. Result: 7 rows inserted into templates table with source='default-fork'
7. User sees 7 templates in their Templates tab
```

### User Customizes a Template
```
1. User taps "Quotation" → "Customise"
2. App creates a NEW row in templates:
   - source = 'custom'
   - base_template_id = original forked template's id
   - sections_json = copy from the fork (user edits this)
3. Original "Quotation" (default-fork) stays untouched
4. User now has 8 templates: 7 default-fork + 1 custom
```

### Admin Updates a Pack
```
1. Admin updates template_definitions for Photography pack
2. Admin bumps industry_packs.version from 1 → 2
3. Next time user opens app, sync checks:
   local pack version < server pack version?
4. If yes → re-fork only the templates with source='default-fork'
   (never touch user's custom templates)
```

---

## Database Size Estimate

Each template's `sections_json` is roughly 2-10 KB of JSON.
A tenant with 7 default + 5 custom templates ≈ 100 KB total.

10,000 tenants × 100 KB = **1 GB** — well within Supabase free tier (500 MB DB).

Actually less, because Postgres JSONB is compressed. Realistically ~300 MB for 10K tenants.
