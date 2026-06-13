-- =============================================
-- SEED: Industry Packs (6 packs)
-- =============================================
-- Fixed UUIDs for reproducibility and cross-reference.
-- Run AFTER schema is created (99-full-schema.sql).

INSERT INTO public.industry_packs (id, slug, name, description, icon, doc_types, labels_json, sort_order, template_count, version)
VALUES

-- ── 1. Photography ──────────────────────
(
  '11111111-1111-1111-1111-111111111001',
  'photography',
  'Photography',
  'Templates for photographers & videographers — quotations, agreements, invoices, shot lists, and more.',
  'camera-outline',
  '["quotation","agreement","invoice","receipt","checklist","challan","feedback"]',
  '{"event_date": "Wedding Date", "venue": "Venue / Location", "checklist": "Shot List"}',
  1,
  7,
  1
),

-- ── 2. Catering ─────────────────────────
(
  '11111111-1111-1111-1111-111111111002',
  'catering',
  'Catering',
  'Templates for caterers & food service businesses — menu quotations, delivery challans, kitchen checklists.',
  'restaurant-outline',
  '["quotation","agreement","invoice","receipt","checklist","challan","feedback"]',
  '{"event_date": "Event Date", "venue": "Venue / Hall", "checklist": "Kitchen Prep List"}',
  2,
  7,
  1
),

-- ── 3. Decoration ───────────────────────
(
  '11111111-1111-1111-1111-111111111003',
  'decoration',
  'Decoration',
  'Templates for event decorators & florists — décor quotations, material challans, setup checklists.',
  'flower-outline',
  '["quotation","agreement","invoice","receipt","checklist","challan","feedback"]',
  '{"event_date": "Event Date", "venue": "Venue / Banquet", "checklist": "Setup Checklist"}',
  3,
  7,
  1
),

-- ── 4. Wedding Planning ─────────────────
(
  '11111111-1111-1111-1111-111111111004',
  'wedding-planning',
  'Wedding Planning',
  'Templates for wedding planners & event managers — planning quotations, vendor coordination, event checklists.',
  'calendar-outline',
  '["quotation","agreement","invoice","receipt","checklist","challan","feedback"]',
  '{"event_date": "Wedding Date", "venue": "Venue", "checklist": "Event Day Checklist"}',
  4,
  7,
  1
),

-- ── 5. Makeup & Mehendi ─────────────────
(
  '11111111-1111-1111-1111-111111111005',
  'makeup-mehendi',
  'Makeup & Mehendi',
  'Templates for makeup artists & mehendi artists — service quotations, bridal checklists, booking agreements.',
  'color-palette-outline',
  '["quotation","agreement","invoice","receipt","checklist","challan","feedback"]',
  '{"event_date": "Event Date", "venue": "Getting Ready Venue", "checklist": "Bridal Prep List"}',
  5,
  7,
  1
),

-- ── 6. DJ & Entertainment ───────────────
(
  '11111111-1111-1111-1111-111111111006',
  'dj-entertainment',
  'DJ & Entertainment',
  'Templates for DJs, bands & performers — performance quotations, equipment challans, sound checklists.',
  'musical-notes-outline',
  '["quotation","agreement","invoice","receipt","checklist","challan","feedback"]',
  '{"event_date": "Event Date", "venue": "Venue / Stage", "checklist": "Equipment Checklist"}',
  6,
  7,
  1
);
