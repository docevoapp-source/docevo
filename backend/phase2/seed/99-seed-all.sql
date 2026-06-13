-- =============================================
-- COMBINED SEED DATA — Run this single file
-- =============================================
-- Paste into Supabase SQL Editor AFTER running
-- schema/99-full-schema.sql.
--
-- Creates:
--   6 industry packs
--   42 template definitions (7 per pack)
--   1 sample tenant (Sharma Photography, Mumbai)
--   1 user + tenant member (Ravi Sharma, owner)
--   5 clients, 3 folders, 7 number sequences
--   2 term sets, 7 forked templates
--   5 sample documents, 5 activity log entries
--
-- Total: ~80 rows across 12 tables

BEGIN;

-- ═══════════════════════════════════════════════
-- PART 1: Industry Packs
-- ═══════════════════════════════════════════════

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


-- ═══════════════════════════════════════════════
-- PART 2A: Template Definitions — Photography & Catering
-- ═══════════════════════════════════════════════

-- =============================================
-- SEED: Template Definitions — Photography & Catering
-- =============================================
-- 7 templates per pack (one per doc_type).
-- Run AFTER 01-industry-packs.sql.
--
-- Section types: info-card, table, terms-list, text-block, signature-row, checklist
-- Field structure: { id, label, type, value, required, options, order }
-- Table rows: label='row', value=JSON '{"description","qty","rate"}'
-- Terms: label='Term', type='multiline', value=term text
-- Checklist items: label='item', type='text', value=item text

-- ╔═══════════════════════════════════════════════╗
-- ║  PHOTOGRAPHY PACK                             ║
-- ║  Pack ID: 11111111-1111-1111-1111-111111111001║
-- ║  Theme: royal-maroon (#8B1A2B / #D4A574)      ║
-- ╚═══════════════════════════════════════════════╝

-- ── 1. Photography Quotation ─────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222001001',
  '11111111-1111-1111-1111-111111111001',
  'Wedding Quotation',
  'Package quote for wedding photography & films',
  'document-text-outline',
  'quotation',
  1,
  '[{"id":"sec-pq-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-pq-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pq-date","label":"Wedding Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-pq-venue","label":"Venue / Location","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-pq-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":3},{"id":"fld-pq-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-pq-packages","title":"Photography Packages","type":"table","fields":[{"id":"fld-pq-row1","label":"row","type":"text","value":"{\"description\":\"Wedding Photography (2 Days)\",\"qty\":1,\"rate\":45000}","required":false,"options":[],"order":0},{"id":"fld-pq-row2","label":"row","type":"text","value":"{\"description\":\"Cinematic Wedding Film\",\"qty\":1,\"rate\":60000}","required":false,"options":[],"order":1},{"id":"fld-pq-row3","label":"row","type":"text","value":"{\"description\":\"Drone Coverage\",\"qty\":1,\"rate\":15000}","required":false,"options":[],"order":2},{"id":"fld-pq-row4","label":"row","type":"text","value":"{\"description\":\"Premium Album (40 pages)\",\"qty\":2,\"rate\":8000}","required":false,"options":[],"order":3},{"id":"fld-pq-row5","label":"row","type":"text","value":"{\"description\":\"Pre-Wedding Shoot (1 Day)\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-pq-totals","title":"Totals","type":"info-card","fields":[{"id":"fld-pq-subtotal","label":"Subtotal","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-pq-gst","label":"GST (18%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-pq-discount","label":"Discount","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-pq-total","label":"Grand Total","type":"money","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":2},{"id":"sec-pq-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-pq-t1","label":"Term","type":"multiline","value":"50% advance payment is required to confirm and booking of wedding dates.","required":false,"options":[],"order":0},{"id":"fld-pq-t2","label":"Term","type":"multiline","value":"Edited photos and the final film will be delivered within 45 working days of the event.","required":false,"options":[],"order":1},{"id":"fld-pq-t3","label":"Term","type":"multiline","value":"Travel and accommodation for outstation events are to be arranged or reimbursed by the client.","required":false,"options":[],"order":2},{"id":"fld-pq-t4","label":"Term","type":"multiline","value":"Raw footage and unedited photos remain the property of the studio and are not deliverable.","required":false,"options":[],"order":3},{"id":"fld-pq-t5","label":"Term","type":"multiline","value":"This quotation is valid for 30 days from the date of issue.","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":3},{"id":"sec-pq-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'QT',
  true,
  1
);

-- ── 2. Photography Agreement ─────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222001002',
  '11111111-1111-1111-1111-111111111001',
  'Photography Agreement',
  'Booking agreement for wedding photography services',
  'create-outline',
  'agreement',
  2,
  '[{"id":"sec-pa-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-pa-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pa-address","label":"Address","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-pa-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":2},{"id":"fld-pa-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-pa-event","title":"Event Details","type":"info-card","fields":[{"id":"fld-pa-evtype","label":"Event Type","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pa-evdate","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-pa-venue","label":"Venue","type":"text","value":"","required":true,"options":[],"order":2},{"id":"fld-pa-evtime","label":"Reporting Time","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-pa-guests","label":"Expected Guests","type":"number","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-pa-services","title":"Services Included","type":"table","fields":[{"id":"fld-pa-row1","label":"row","type":"text","value":"{\"description\":\"Candid Photography (Full Day)\",\"qty\":1,\"rate\":35000}","required":false,"options":[],"order":0},{"id":"fld-pa-row2","label":"row","type":"text","value":"{\"description\":\"Traditional Photography\",\"qty\":1,\"rate\":15000}","required":false,"options":[],"order":1},{"id":"fld-pa-row3","label":"row","type":"text","value":"{\"description\":\"Cinematic Highlight Film\",\"qty\":1,\"rate\":40000}","required":false,"options":[],"order":2},{"id":"fld-pa-row4","label":"row","type":"text","value":"{\"description\":\"Premium Wedding Album\",\"qty\":1,\"rate\":12000}","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":2},{"id":"sec-pa-payment","title":"Payment Schedule","type":"table","fields":[{"id":"fld-pa-pay1","label":"row","type":"text","value":"{\"description\":\"Advance (at Booking)\",\"qty\":1,\"rate\":51000}","required":false,"options":[],"order":0},{"id":"fld-pa-pay2","label":"row","type":"text","value":"{\"description\":\"Before Event Day\",\"qty\":1,\"rate\":30000}","required":false,"options":[],"order":1},{"id":"fld-pa-pay3","label":"row","type":"text","value":"{\"description\":\"On Delivery of Albums\",\"qty\":1,\"rate\":21000}","required":false,"options":[],"order":2}],"visible":true,"removable":true,"order":3},{"id":"sec-pa-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-pa-t1","label":"Term","type":"multiline","value":"The photographer reserves the right to use selected images for portfolio and social media unless the client opts out in writing.","required":false,"options":[],"order":0},{"id":"fld-pa-t2","label":"Term","type":"multiline","value":"Cancellation within 15 days of the event will result in forfeiture of the advance amount.","required":false,"options":[],"order":1},{"id":"fld-pa-t3","label":"Term","type":"multiline","value":"In case of force majeure, the studio will provide a replacement team of equivalent calibre.","required":false,"options":[],"order":2},{"id":"fld-pa-t4","label":"Term","type":"multiline","value":"Additional hours beyond the agreed schedule will be charged at Rs 5,000 per hour.","required":false,"options":[],"order":3}],"visible":true,"removable":true,"order":4},{"id":"sec-pa-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":5}]'::jsonb,
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'AGR',
  true,
  1
);

-- ── 3. Photography Invoice ───────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222001003',
  '11111111-1111-1111-1111-111111111001',
  'Tax Invoice',
  'GST invoice for photography services rendered',
  'receipt-outline',
  'invoice',
  3,
  '[{"id":"sec-pi-client","title":"Bill To","type":"info-card","fields":[{"id":"fld-pi-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pi-address","label":"Address","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-pi-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":2},{"id":"fld-pi-gstin","label":"GSTIN","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-pi-invdate","label":"Invoice Date","type":"date","value":"","required":true,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-pi-services","title":"Services Rendered","type":"table","fields":[{"id":"fld-pi-row1","label":"row","type":"text","value":"{\"description\":\"Wedding Photography & Video Package\",\"qty\":1,\"rate\":95000}","required":false,"options":[],"order":0},{"id":"fld-pi-row2","label":"row","type":"text","value":"{\"description\":\"Pre-Wedding Shoot\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":1},{"id":"fld-pi-row3","label":"row","type":"text","value":"{\"description\":\"Premium Album (40 pages)\",\"qty\":2,\"rate\":8000}","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":1},{"id":"sec-pi-totals","title":"Totals","type":"info-card","fields":[{"id":"fld-pi-subtotal","label":"Subtotal","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-pi-cgst","label":"CGST (9%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-pi-sgst","label":"SGST (9%)","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-pi-total","label":"Total Amount","type":"money","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":2},{"id":"sec-pi-payment","title":"Payment Information","type":"info-card","fields":[{"id":"fld-pi-bank","label":"Bank Name","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-pi-acct","label":"Account No","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-pi-ifsc","label":"IFSC Code","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-pi-upi","label":"UPI ID","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":true,"order":3},{"id":"sec-pi-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'INV',
  true,
  1
);

-- ── 4. Photography Receipt ───────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222001004',
  '11111111-1111-1111-1111-111111111001',
  'Payment Receipt',
  'Acknowledge advance or final payment for photography',
  'wallet-outline',
  'receipt',
  4,
  '[{"id":"sec-pr-client","title":"Received From","type":"info-card","fields":[{"id":"fld-pr-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pr-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-pr-date","label":"Receipt Date","type":"date","value":"","required":true,"options":[],"order":2}],"visible":true,"removable":false,"order":0},{"id":"sec-pr-payment","title":"Payment Details","type":"info-card","fields":[{"id":"fld-pr-mode","label":"Payment Mode","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pr-ref","label":"Reference / Txn No","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-pr-towards","label":"Payment Towards","type":"text","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":1},{"id":"sec-pr-amount","title":"Amount","type":"info-card","fields":[{"id":"fld-pr-amount","label":"Amount Received","type":"money","value":"","required":true,"options":[],"order":0},{"id":"fld-pr-balance","label":"Balance Due","type":"money","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":2},{"id":"sec-pr-note","title":"Notes","type":"text-block","fields":[{"id":"fld-pr-note","label":"Note","type":"text","value":"Thank you for your payment. This receipt confirms the amount received towards your photography booking. The balance amount, if any, is payable before final delivery of albums and films.","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'RCT',
  true,
  1
);

-- ── 5. Photography Shot List (Checklist) ─────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222001005',
  '11111111-1111-1111-1111-111111111001',
  'Shot List',
  'Comprehensive checklist for wedding day coverage',
  'checkbox-outline',
  'checklist',
  5,
  '[{"id":"sec-ps-event","title":"Event Information","type":"info-card","fields":[{"id":"fld-ps-couple","label":"Couple Names","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-ps-date","label":"Wedding Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-ps-venue","label":"Venue","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-ps-lead","label":"Lead Photographer","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-ps-prewed","title":"Pre-Wedding & Getting Ready","type":"checklist","fields":[{"id":"fld-ps-c01","label":"item","type":"text","value":"Bride getting ready — makeup, draping","required":false,"options":[],"order":0},{"id":"fld-ps-c02","label":"item","type":"text","value":"Groom getting ready — sherwani, sehra","required":false,"options":[],"order":1},{"id":"fld-ps-c03","label":"item","type":"text","value":"Bridal lehenga & jewellery flat-lay","required":false,"options":[],"order":2},{"id":"fld-ps-c04","label":"item","type":"text","value":"Mehendi close-up shots","required":false,"options":[],"order":3},{"id":"fld-ps-c05","label":"item","type":"text","value":"Family portraits (both sides)","required":false,"options":[],"order":4},{"id":"fld-ps-c06","label":"item","type":"text","value":"Bride with bridesmaids","required":false,"options":[],"order":5},{"id":"fld-ps-c07","label":"item","type":"text","value":"Groom with groomsmen / baraat squad","required":false,"options":[],"order":6}],"visible":true,"removable":true,"order":1},{"id":"sec-ps-ceremony","title":"Ceremony Shots","type":"checklist","fields":[{"id":"fld-ps-c08","label":"item","type":"text","value":"Baraat arrival — groom on horse / car","required":false,"options":[],"order":0},{"id":"fld-ps-c09","label":"item","type":"text","value":"Jaimala (garland exchange)","required":false,"options":[],"order":1},{"id":"fld-ps-c10","label":"item","type":"text","value":"Pheras / wedding rituals at mandap","required":false,"options":[],"order":2},{"id":"fld-ps-c11","label":"item","type":"text","value":"Sindoor & mangalsutra moment","required":false,"options":[],"order":3},{"id":"fld-ps-c12","label":"item","type":"text","value":"Kanyadaan — emotional moment","required":false,"options":[],"order":4},{"id":"fld-ps-c13","label":"item","type":"text","value":"Vidaai — bride''s farewell","required":false,"options":[],"order":5},{"id":"fld-ps-c14","label":"item","type":"text","value":"Venue décor & mandap wide shots","required":false,"options":[],"order":6}],"visible":true,"removable":true,"order":2},{"id":"sec-ps-reception","title":"Reception & Party","type":"checklist","fields":[{"id":"fld-ps-c15","label":"item","type":"text","value":"Couple entry — grand reception entrance","required":false,"options":[],"order":0},{"id":"fld-ps-c16","label":"item","type":"text","value":"Cake cutting / ring ceremony","required":false,"options":[],"order":1},{"id":"fld-ps-c17","label":"item","type":"text","value":"First dance / couple moments","required":false,"options":[],"order":2},{"id":"fld-ps-c18","label":"item","type":"text","value":"Table shots — food & décor details","required":false,"options":[],"order":3},{"id":"fld-ps-c19","label":"item","type":"text","value":"Guest candids & group photos","required":false,"options":[],"order":4},{"id":"fld-ps-c20","label":"item","type":"text","value":"DJ / sangeet performances","required":false,"options":[],"order":5}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  NULL,
  true,
  1
);

-- ── 6. Photography Challan ───────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222001006',
  '11111111-1111-1111-1111-111111111001',
  'Delivery Challan',
  'Handover note for albums, drives, and equipment',
  'cube-outline',
  'challan',
  6,
  '[{"id":"sec-pc-delivery","title":"Delivery Information","type":"info-card","fields":[{"id":"fld-pc-client","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pc-date","label":"Delivery Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-pc-address","label":"Delivery Address","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-pc-phone","label":"Contact Phone","type":"phone","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-pc-items","title":"Items Delivered","type":"table","fields":[{"id":"fld-pc-row1","label":"row","type":"text","value":"{\"description\":\"Premium Wedding Album (40 pages)\",\"qty\":2,\"rate\":0}","required":false,"options":[],"order":0},{"id":"fld-pc-row2","label":"row","type":"text","value":"{\"description\":\"Parents Album (24 pages)\",\"qty\":2,\"rate\":0}","required":false,"options":[],"order":1},{"id":"fld-pc-row3","label":"row","type":"text","value":"{\"description\":\"Pendrive — Edited Photos\",\"qty\":1,\"rate\":0}","required":false,"options":[],"order":2},{"id":"fld-pc-row4","label":"row","type":"text","value":"{\"description\":\"Pendrive — Wedding Film + Highlights\",\"qty\":1,\"rate\":0}","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":1},{"id":"sec-pc-received","title":"Received By","type":"info-card","fields":[{"id":"fld-pc-recname","label":"Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pc-recphone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-pc-recdate","label":"Date","type":"date","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":2},{"id":"sec-pc-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":3}]'::jsonb,
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'CHL',
  true,
  1
);

-- ── 7. Photography Feedback ──────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222001007',
  '11111111-1111-1111-1111-111111111001',
  'Client Feedback',
  'Post-delivery feedback form for photography services',
  'chatbubble-ellipses-outline',
  'feedback',
  7,
  '[{"id":"sec-pf-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-pf-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-pf-event","label":"Event","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-pf-date","label":"Event Date","type":"date","value":"","required":false,"options":[],"order":2},{"id":"fld-pf-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-pf-rating","title":"Service Rating","type":"info-card","fields":[{"id":"fld-pf-photo","label":"Photography Quality","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-pf-video","label":"Video Quality","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-pf-album","label":"Album Quality","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-pf-punctuality","label":"Punctuality","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-pf-behaviour","label":"Team Behaviour","type":"text","value":"","required":false,"options":[],"order":4},{"id":"fld-pf-overall","label":"Overall Experience","type":"text","value":"","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":1},{"id":"sec-pf-comments","title":"Comments & Suggestions","type":"text-block","fields":[{"id":"fld-pf-comment","label":"Comments","type":"text","value":"","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":2}]'::jsonb,
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  NULL,
  true,
  1
);


-- ╔═══════════════════════════════════════════════╗
-- ║  CATERING PACK                                ║
-- ║  Pack ID: 11111111-1111-1111-1111-111111111002║
-- ║  Theme: warm-gold (#B8860B / #8B4513)         ║
-- ╚═══════════════════════════════════════════════╝

-- ── 1. Catering Menu Quotation ───────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222002001',
  '11111111-1111-1111-1111-111111111002',
  'Menu Quotation',
  'Detailed menu quote for wedding & event catering',
  'document-text-outline',
  'quotation',
  1,
  '[{"id":"sec-cq-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-cq-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-cq-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-cq-venue","label":"Venue / Hall","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-cq-guests","label":"Expected Guests","type":"number","value":"","required":true,"options":[],"order":3},{"id":"fld-cq-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-cq-menu","title":"Menu Items","type":"table","fields":[{"id":"fld-cq-row1","label":"row","type":"text","value":"{\"description\":\"Welcome Drinks (Jal Jeera, Masala Chaas)\",\"qty\":500,\"rate\":45}","required":false,"options":[],"order":0},{"id":"fld-cq-row2","label":"row","type":"text","value":"{\"description\":\"Starters — Paneer Tikka\",\"qty\":500,\"rate\":80}","required":false,"options":[],"order":1},{"id":"fld-cq-row3","label":"row","type":"text","value":"{\"description\":\"Starters — Hara Bhara Kebab\",\"qty\":500,\"rate\":65}","required":false,"options":[],"order":2},{"id":"fld-cq-row4","label":"row","type":"text","value":"{\"description\":\"Main Course — Dal Makhani\",\"qty\":500,\"rate\":60}","required":false,"options":[],"order":3},{"id":"fld-cq-row5","label":"row","type":"text","value":"{\"description\":\"Main Course — Shahi Paneer\",\"qty\":500,\"rate\":75}","required":false,"options":[],"order":4},{"id":"fld-cq-row6","label":"row","type":"text","value":"{\"description\":\"Main Course — Veg Biryani\",\"qty\":500,\"rate\":70}","required":false,"options":[],"order":5},{"id":"fld-cq-row7","label":"row","type":"text","value":"{\"description\":\"Breads — Naan & Roti (Assorted)\",\"qty\":500,\"rate\":30}","required":false,"options":[],"order":6},{"id":"fld-cq-row8","label":"row","type":"text","value":"{\"description\":\"Desserts — Gulab Jamun\",\"qty\":500,\"rate\":40}","required":false,"options":[],"order":7},{"id":"fld-cq-row9","label":"row","type":"text","value":"{\"description\":\"Desserts — Ice Cream Counter\",\"qty\":500,\"rate\":55}","required":false,"options":[],"order":8}],"visible":true,"removable":false,"order":1},{"id":"sec-cq-charges","title":"Service Charges","type":"info-card","fields":[{"id":"fld-cq-service","label":"Service Staff Charges","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-cq-crockery","label":"Crockery & Cutlery","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-cq-transport","label":"Transport & Setup","type":"money","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":true,"order":2},{"id":"sec-cq-totals","title":"Totals","type":"info-card","fields":[{"id":"fld-cq-subtotal","label":"Food Subtotal","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-cq-gst","label":"GST (5%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-cq-total","label":"Grand Total","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-cq-perplate","label":"Per Plate Cost","type":"money","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":3},{"id":"sec-cq-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-cq-t1","label":"Term","type":"multiline","value":"50% advance is required at the time of booking. Balance to be paid 2 days before the event.","required":false,"options":[],"order":0},{"id":"fld-cq-t2","label":"Term","type":"multiline","value":"Final guest count must be confirmed at least 5 days before the event. Billing will be on actual count or confirmed count, whichever is higher.","required":false,"options":[],"order":1},{"id":"fld-cq-t3","label":"Term","type":"multiline","value":"Menu changes are allowed up to 7 days before the event, subject to availability.","required":false,"options":[],"order":2},{"id":"fld-cq-t4","label":"Term","type":"multiline","value":"The caterer will provide service staff, crockery, and buffet setup at the venue. Cooking area and water supply to be arranged by the client.","required":false,"options":[],"order":3},{"id":"fld-cq-t5","label":"Term","type":"multiline","value":"This quotation is valid for 15 days from the date of issue.","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":4},{"id":"sec-cq-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":5}]'::jsonb,
  '{"presetId":"warm-gold","overrides":{"primary":"#B8860B","accent":"#8B4513","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'QT',
  true,
  1
);

-- ── 2. Catering Agreement ────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222002002',
  '11111111-1111-1111-1111-111111111002',
  'Catering Agreement',
  'Service agreement for wedding & event catering',
  'create-outline',
  'agreement',
  2,
  '[{"id":"sec-ca-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-ca-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-ca-address","label":"Address","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-ca-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":2},{"id":"fld-ca-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-ca-event","title":"Event Details","type":"info-card","fields":[{"id":"fld-ca-evtype","label":"Event Type","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-ca-evdate","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-ca-venue","label":"Venue","type":"text","value":"","required":true,"options":[],"order":2},{"id":"fld-ca-guests","label":"Expected Guests","type":"number","value":"","required":true,"options":[],"order":3},{"id":"fld-ca-meals","label":"Meal Type","type":"text","value":"","required":false,"options":[],"order":4},{"id":"fld-ca-servtime","label":"Service Timing","type":"text","value":"","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":1},{"id":"sec-ca-menu","title":"Menu Selection","type":"info-card","fields":[{"id":"fld-ca-starters","label":"Starters (Count)","type":"number","value":"","required":false,"options":[],"order":0},{"id":"fld-ca-mains","label":"Main Course Items","type":"number","value":"","required":false,"options":[],"order":1},{"id":"fld-ca-breads","label":"Breads","type":"number","value":"","required":false,"options":[],"order":2},{"id":"fld-ca-desserts","label":"Desserts","type":"number","value":"","required":false,"options":[],"order":3},{"id":"fld-ca-beverages","label":"Beverages","type":"text","value":"","required":false,"options":[],"order":4},{"id":"fld-ca-perplate","label":"Per Plate Rate","type":"money","value":"","required":true,"options":[],"order":5}],"visible":true,"removable":false,"order":2},{"id":"sec-ca-services","title":"Service Details","type":"table","fields":[{"id":"fld-ca-row1","label":"row","type":"text","value":"{\"description\":\"Catering (per plate x 500 guests)\",\"qty\":500,\"rate\":650}","required":false,"options":[],"order":0},{"id":"fld-ca-row2","label":"row","type":"text","value":"{\"description\":\"Service Staff (20 waiters)\",\"qty\":20,\"rate\":1500}","required":false,"options":[],"order":1},{"id":"fld-ca-row3","label":"row","type":"text","value":"{\"description\":\"Buffet Setup & Décor\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":2},{"id":"fld-ca-row4","label":"row","type":"text","value":"{\"description\":\"Live Counter — Dosa & Chaat\",\"qty\":1,\"rate\":18000}","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":3},{"id":"sec-ca-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-ca-t1","label":"Term","type":"multiline","value":"50% advance is required to confirm the booking. Remaining balance must be cleared 48 hours before the event.","required":false,"options":[],"order":0},{"id":"fld-ca-t2","label":"Term","type":"multiline","value":"Cancellation within 7 days of the event will attract a 25% cancellation charge on the total amount.","required":false,"options":[],"order":1},{"id":"fld-ca-t3","label":"Term","type":"multiline","value":"The client must provide adequate kitchen space, electricity, and water supply at the venue.","required":false,"options":[],"order":2},{"id":"fld-ca-t4","label":"Term","type":"multiline","value":"Any additional items or guest count increase after confirmation will be billed separately at prevailing rates.","required":false,"options":[],"order":3},{"id":"fld-ca-t5","label":"Term","type":"multiline","value":"The caterer is not responsible for leftover food disposal. Packing of leftover food can be arranged at additional cost.","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":4},{"id":"sec-ca-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":5}]'::jsonb,
  '{"presetId":"warm-gold","overrides":{"primary":"#B8860B","accent":"#8B4513","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'AGR',
  true,
  1
);

-- ── 3. Catering Invoice ──────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222002003',
  '11111111-1111-1111-1111-111111111002',
  'Catering Invoice',
  'Tax invoice for catering services rendered',
  'receipt-outline',
  'invoice',
  3,
  '[{"id":"sec-ci-client","title":"Bill To","type":"info-card","fields":[{"id":"fld-ci-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-ci-address","label":"Address","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-ci-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":2},{"id":"fld-ci-gstin","label":"GSTIN","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-ci-invdate","label":"Invoice Date","type":"date","value":"","required":true,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-ci-items","title":"Items Served","type":"table","fields":[{"id":"fld-ci-row1","label":"row","type":"text","value":"{\"description\":\"Catering — Veg Menu (per plate)\",\"qty\":480,\"rate\":650}","required":false,"options":[],"order":0},{"id":"fld-ci-row2","label":"row","type":"text","value":"{\"description\":\"Live Counter — Dosa Station\",\"qty\":1,\"rate\":12000}","required":false,"options":[],"order":1},{"id":"fld-ci-row3","label":"row","type":"text","value":"{\"description\":\"Live Counter — Chaat Counter\",\"qty\":1,\"rate\":10000}","required":false,"options":[],"order":2},{"id":"fld-ci-row4","label":"row","type":"text","value":"{\"description\":\"Extra Dessert — Jalebi Station\",\"qty\":1,\"rate\":8000}","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":1},{"id":"sec-ci-charges","title":"Service Charges","type":"info-card","fields":[{"id":"fld-ci-staff","label":"Service Staff","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-ci-transport","label":"Transport & Logistics","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-ci-crockery","label":"Crockery & Setup","type":"money","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":true,"order":2},{"id":"sec-ci-totals","title":"Totals","type":"info-card","fields":[{"id":"fld-ci-subtotal","label":"Subtotal","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-ci-gst","label":"GST (5%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-ci-total","label":"Total Amount","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-ci-advance","label":"Advance Paid","type":"money","value":"","required":false,"options":[],"order":3},{"id":"fld-ci-balance","label":"Balance Due","type":"money","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":3},{"id":"sec-ci-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"warm-gold","overrides":{"primary":"#B8860B","accent":"#8B4513","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'INV',
  true,
  1
);

-- ── 4. Catering Receipt ──────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222002004',
  '11111111-1111-1111-1111-111111111002',
  'Payment Receipt',
  'Acknowledge advance or final payment for catering',
  'wallet-outline',
  'receipt',
  4,
  '[{"id":"sec-cr-client","title":"Received From","type":"info-card","fields":[{"id":"fld-cr-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-cr-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-cr-date","label":"Receipt Date","type":"date","value":"","required":true,"options":[],"order":2}],"visible":true,"removable":false,"order":0},{"id":"sec-cr-payment","title":"Payment Details","type":"info-card","fields":[{"id":"fld-cr-mode","label":"Payment Mode","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-cr-ref","label":"Reference / Txn No","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-cr-towards","label":"Payment Towards","type":"text","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":1},{"id":"sec-cr-amount","title":"Amount","type":"info-card","fields":[{"id":"fld-cr-amount","label":"Amount Received","type":"money","value":"","required":true,"options":[],"order":0},{"id":"fld-cr-balance","label":"Balance Due","type":"money","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":2},{"id":"sec-cr-note","title":"Notes","type":"text-block","fields":[{"id":"fld-cr-note","label":"Note","type":"text","value":"Thank you for your payment. This receipt confirms the amount received towards your catering booking. Please retain this receipt for your records. Balance amount, if any, is to be settled before the event date.","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"warm-gold","overrides":{"primary":"#B8860B","accent":"#8B4513","borderStyle":"royal","headerStyle":"logo"}}'::jsonb,
  'RCT',
  true,
  1
);

-- ── 5. Kitchen Checklist ─────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222002005',
  '11111111-1111-1111-1111-111111111002',
  'Kitchen Checklist',
  'Preparation and service checklist for event catering',
  'checkbox-outline',
  'checklist',
  5,
  '[{"id":"sec-ck-prep","title":"Kitchen Preparation","type":"checklist","fields":[{"id":"fld-ck-c01","label":"item","type":"text","value":"All vegetables washed and chopped","required":false,"options":[],"order":0},{"id":"fld-ck-c02","label":"item","type":"text","value":"Paneer, curd, and dairy items checked for freshness","required":false,"options":[],"order":1},{"id":"fld-ck-c03","label":"item","type":"text","value":"Spice mixes and masalas pre-measured","required":false,"options":[],"order":2},{"id":"fld-ck-c04","label":"item","type":"text","value":"Rice soaked and drained","required":false,"options":[],"order":3},{"id":"fld-ck-c05","label":"item","type":"text","value":"Dough prepared for breads (naan, roti, puri)","required":false,"options":[],"order":4},{"id":"fld-ck-c06","label":"item","type":"text","value":"Dessert items prepared and chilled","required":false,"options":[],"order":5},{"id":"fld-ck-c07","label":"item","type":"text","value":"Cooking oil, ghee, and butter stocked","required":false,"options":[],"order":6},{"id":"fld-ck-c08","label":"item","type":"text","value":"All cooking utensils and chafing dishes loaded","required":false,"options":[],"order":7}],"visible":true,"removable":true,"order":0},{"id":"sec-ck-setup","title":"Venue Setup","type":"checklist","fields":[{"id":"fld-ck-c09","label":"item","type":"text","value":"Kitchen area set up with gas / electric stoves","required":false,"options":[],"order":0},{"id":"fld-ck-c10","label":"item","type":"text","value":"Water supply verified and connected","required":false,"options":[],"order":1},{"id":"fld-ck-c11","label":"item","type":"text","value":"Buffet tables arranged and levelled","required":false,"options":[],"order":2},{"id":"fld-ck-c12","label":"item","type":"text","value":"Chafing dishes placed with fuel cans","required":false,"options":[],"order":3},{"id":"fld-ck-c13","label":"item","type":"text","value":"Crockery, cutlery, and glasses laid out","required":false,"options":[],"order":4},{"id":"fld-ck-c14","label":"item","type":"text","value":"Buffet signage / menu cards displayed","required":false,"options":[],"order":5},{"id":"fld-ck-c15","label":"item","type":"text","value":"Handwash station set up for guests","required":false,"options":[],"order":6}],"visible":true,"removable":true,"order":1},{"id":"sec-ck-service","title":"Service Readiness","type":"checklist","fields":[{"id":"fld-ck-c16","label":"item","type":"text","value":"All service staff briefed on menu and timings","required":false,"options":[],"order":0},{"id":"fld-ck-c17","label":"item","type":"text","value":"Staff uniforms and gloves distributed","required":false,"options":[],"order":1},{"id":"fld-ck-c18","label":"item","type":"text","value":"Live counter stations ready (dosa, chaat, etc.)","required":false,"options":[],"order":2},{"id":"fld-ck-c19","label":"item","type":"text","value":"Beverage / welcome drink station set up","required":false,"options":[],"order":3},{"id":"fld-ck-c20","label":"item","type":"text","value":"Dustbins and waste disposal arranged","required":false,"options":[],"order":4},{"id":"fld-ck-c21","label":"item","type":"text","value":"Emergency supplies — extra plates, napkins, foil","required":false,"options":[],"order":5}],"visible":true,"removable":true,"order":2}]'::jsonb,
  '{"presetId":"warm-gold","overrides":{"primary":"#B8860B","accent":"#8B4513","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  NULL,
  true,
  1
);

-- ── 6. Catering Delivery Challan ─────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222002006',
  '11111111-1111-1111-1111-111111111002',
  'Delivery Challan',
  'Material and supplies delivery note for catering events',
  'cube-outline',
  'challan',
  6,
  '[{"id":"sec-cc-delivery","title":"Delivery Information","type":"info-card","fields":[{"id":"fld-cc-event","label":"Event / Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-cc-date","label":"Delivery Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-cc-venue","label":"Venue Address","type":"text","value":"","required":true,"options":[],"order":2},{"id":"fld-cc-contact","label":"On-Site Contact","type":"phone","value":"","required":false,"options":[],"order":3},{"id":"fld-cc-vehicle","label":"Vehicle No","type":"text","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-cc-items","title":"Items Delivered","type":"table","fields":[{"id":"fld-cc-row1","label":"row","type":"text","value":"{\"description\":\"Chafing Dishes (Large)\",\"qty\":10,\"rate\":0}","required":false,"options":[],"order":0},{"id":"fld-cc-row2","label":"row","type":"text","value":"{\"description\":\"Buffet Tables (Foldable)\",\"qty\":6,\"rate\":0}","required":false,"options":[],"order":1},{"id":"fld-cc-row3","label":"row","type":"text","value":"{\"description\":\"Gas Cylinders\",\"qty\":4,\"rate\":0}","required":false,"options":[],"order":2},{"id":"fld-cc-row4","label":"row","type":"text","value":"{\"description\":\"Crockery Set (500 pax)\",\"qty\":1,\"rate\":0}","required":false,"options":[],"order":3},{"id":"fld-cc-row5","label":"row","type":"text","value":"{\"description\":\"Cutlery Set (500 pax)\",\"qty\":1,\"rate\":0}","required":false,"options":[],"order":4},{"id":"fld-cc-row6","label":"row","type":"text","value":"{\"description\":\"Raw Materials — Vegetables & Groceries\",\"qty\":1,\"rate\":0}","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":1},{"id":"sec-cc-received","title":"Received By","type":"info-card","fields":[{"id":"fld-cc-recname","label":"Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-cc-recphone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-cc-recdate","label":"Date & Time","type":"text","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":2},{"id":"sec-cc-sign","title":"Signatures","type":"signature-row","fields":[],"visible":true,"removable":false,"order":3}]'::jsonb,
  '{"presetId":"warm-gold","overrides":{"primary":"#B8860B","accent":"#8B4513","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  'CHL',
  true,
  1
);

-- ── 7. Catering Feedback ─────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222002007',
  '11111111-1111-1111-1111-111111111002',
  'Client Feedback',
  'Post-event feedback form for catering services',
  'chatbubble-ellipses-outline',
  'feedback',
  7,
  '[{"id":"sec-cf-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-cf-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-cf-event","label":"Event Name","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-cf-date","label":"Event Date","type":"date","value":"","required":false,"options":[],"order":2},{"id":"fld-cf-guests","label":"Guests Served","type":"number","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-cf-food","title":"Food Quality","type":"info-card","fields":[{"id":"fld-cf-taste","label":"Taste & Flavour","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-cf-variety","label":"Menu Variety","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-cf-freshness","label":"Freshness & Hygiene","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-cf-quantity","label":"Quantity / Sufficiency","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-cf-presentation","label":"Presentation & Display","type":"text","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-cf-service","title":"Service Quality","type":"info-card","fields":[{"id":"fld-cf-punctuality","label":"Punctuality & Setup","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-cf-staff","label":"Staff Behaviour","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-cf-cleanliness","label":"Cleanliness","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-cf-overall","label":"Overall Satisfaction","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":2},{"id":"sec-cf-comments","title":"Comments & Suggestions","type":"text-block","fields":[{"id":"fld-cf-comment","label":"Comments","type":"text","value":"","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"warm-gold","overrides":{"primary":"#B8860B","accent":"#8B4513","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  NULL,
  true,
  1
);


-- ═══════════════════════════════════════════════
-- PART 2B: Template Definitions — Decoration & Wedding Planning
-- ═══════════════════════════════════════════════

-- =============================================
-- SEED: Template Definitions — Decoration & Wedding Planning
-- =============================================
-- 7 templates per pack (one per doc_type).
-- Run AFTER 01-industry-packs.sql.

-- ════════════════════════════════════════════════
-- ██  DECORATION PACK  (11111111-1111-1111-1111-111111111003)
-- ════════════════════════════════════════════════

-- ── 1. Décor Quotation ──────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222003001',
  '11111111-1111-1111-1111-111111111003',
  'Décor Quotation',
  'Detailed décor package quote for weddings & events',
  'color-palette-outline',
  'quotation',
  1,
  '[{"id":"sec-dq-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-dq-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-dq-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-dq-venue","label":"Venue / Banquet Hall","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-dq-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":3},{"id":"fld-dq-event-type","label":"Event Type","type":"text","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-dq-packages","title":"Décor Packages","type":"table","fields":[{"id":"fld-dq-row-1","label":"row","type":"text","value":"{\"description\":\"Royal Stage Setup (20x12 ft, floral backdrop, LED panels)\",\"qty\":1,\"rate\":85000}","required":false,"options":[],"order":0},{"id":"fld-dq-row-2","label":"row","type":"text","value":"{\"description\":\"Mandap Decoration (fresh flowers, drapes, kalash)\",\"qty\":1,\"rate\":65000}","required":false,"options":[],"order":1},{"id":"fld-dq-row-3","label":"row","type":"text","value":"{\"description\":\"Entrance Gate & Pathway (floral arches, lanterns)\",\"qty\":1,\"rate\":35000}","required":false,"options":[],"order":2},{"id":"fld-dq-row-4","label":"row","type":"text","value":"{\"description\":\"Guest Table Centrepieces (20 tables)\",\"qty\":20,\"rate\":1500}","required":false,"options":[],"order":3},{"id":"fld-dq-row-5","label":"row","type":"text","value":"{\"description\":\"Ambient Lighting Package (fairy lights, chandeliers, uplighting)\",\"qty\":1,\"rate\":45000}","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-dq-addons","title":"Add-Ons","type":"table","fields":[{"id":"fld-dq-addon-1","label":"row","type":"text","value":"{\"description\":\"Phoolon Ki Chadar (floral canopy for bridal entry)\",\"qty\":1,\"rate\":12000}","required":false,"options":[],"order":0},{"id":"fld-dq-addon-2","label":"row","type":"text","value":"{\"description\":\"Car Decoration (flowers & ribbons)\",\"qty\":1,\"rate\":5000}","required":false,"options":[],"order":1},{"id":"fld-dq-addon-3","label":"row","type":"text","value":"{\"description\":\"Haldi & Mehendi Seating Setup\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":2}],"visible":true,"removable":true,"order":2},{"id":"sec-dq-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-dq-term-1","label":"Term","type":"multiline","value":"50% advance is required at the time of booking to confirm the date and commence material procurement.","required":false,"options":[],"order":0},{"id":"fld-dq-term-2","label":"Term","type":"multiline","value":"Balance payment must be cleared on the day of the event, before setup begins.","required":false,"options":[],"order":1},{"id":"fld-dq-term-3","label":"Term","type":"multiline","value":"Any changes to the décor scope after confirmation may attract additional charges.","required":false,"options":[],"order":2},{"id":"fld-dq-term-4","label":"Term","type":"multiline","value":"Fresh flowers are subject to seasonal availability; suitable alternatives of equal value will be used if required.","required":false,"options":[],"order":3},{"id":"fld-dq-term-5","label":"Term","type":"multiline","value":"Venue access for setup must be provided at least 8 hours before the event start time.","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":3},{"id":"sec-dq-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-dq-sig-client","label":"Client Signature","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-dq-sig-vendor","label":"Decorator Signature","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"elegant-purple","overrides":{"primary":"#6C3483","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'QT',
  true,
  1
);

-- ── 2. Décor Agreement ──────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222003002',
  '11111111-1111-1111-1111-111111111003',
  'Décor Agreement',
  'Service agreement for wedding & event decoration',
  'document-text-outline',
  'agreement',
  2,
  '[{"id":"sec-da-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-da-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-da-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-da-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":2},{"id":"fld-da-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-da-event","title":"Event & Venue Details","type":"info-card","fields":[{"id":"fld-da-event-type","label":"Event Type","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-da-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-da-venue","label":"Venue Name","type":"text","value":"","required":true,"options":[],"order":2},{"id":"fld-da-venue-addr","label":"Venue Address","type":"textarea","value":"","required":false,"options":[],"order":3},{"id":"fld-da-setup-time","label":"Setup Access Time","type":"text","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-da-scope","title":"Décor Scope","type":"table","fields":[{"id":"fld-da-row-1","label":"row","type":"text","value":"{\"description\":\"Stage Decoration (as per approved design)\",\"qty\":1,\"rate\":85000}","required":false,"options":[],"order":0},{"id":"fld-da-row-2","label":"row","type":"text","value":"{\"description\":\"Mandap Setup with Fresh Flowers\",\"qty\":1,\"rate\":65000}","required":false,"options":[],"order":1},{"id":"fld-da-row-3","label":"row","type":"text","value":"{\"description\":\"Entrance & Pathway Decoration\",\"qty\":1,\"rate\":35000}","required":false,"options":[],"order":2},{"id":"fld-da-row-4","label":"row","type":"text","value":"{\"description\":\"Lighting & Ambience Package\",\"qty\":1,\"rate\":45000}","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":2},{"id":"sec-da-payment","title":"Payment Schedule","type":"info-card","fields":[{"id":"fld-da-total","label":"Total Amount","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-da-advance","label":"Advance (50%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-da-balance","label":"Balance Due Before Setup","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-da-mode","label":"Payment Mode","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":3},{"id":"sec-da-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-da-term-1","label":"Term","type":"multiline","value":"This agreement is valid only for the event date and venue mentioned above.","required":false,"options":[],"order":0},{"id":"fld-da-term-2","label":"Term","type":"multiline","value":"Cancellation within 7 days of the event will forfeit the advance amount.","required":false,"options":[],"order":1},{"id":"fld-da-term-3","label":"Term","type":"multiline","value":"The decorator reserves the right to dismantle and remove all décor materials within 12 hours of event completion.","required":false,"options":[],"order":2},{"id":"fld-da-term-4","label":"Term","type":"multiline","value":"Any damage to décor items caused by guests or venue staff will be billed separately.","required":false,"options":[],"order":3},{"id":"fld-da-term-5","label":"Term","type":"multiline","value":"Design changes requested after final approval may incur additional charges and require 48 hours notice.","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":4},{"id":"sec-da-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-da-sig-client","label":"Client Signature","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-da-sig-vendor","label":"Decorator Signature","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":5}]'::jsonb,
  '{"presetId":"elegant-purple","overrides":{"primary":"#6C3483","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'AGR',
  true,
  1
);

-- ── 3. Décor Invoice ────────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222003003',
  '11111111-1111-1111-1111-111111111003',
  'Décor Invoice',
  'Tax invoice for decoration services rendered',
  'receipt-outline',
  'invoice',
  3,
  '[{"id":"sec-di-client","title":"Bill To","type":"info-card","fields":[{"id":"fld-di-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-di-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":1},{"id":"fld-di-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":2},{"id":"fld-di-gstin","label":"GSTIN","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-di-work","title":"Work Completed","type":"table","fields":[{"id":"fld-di-row-1","label":"row","type":"text","value":"{\"description\":\"Stage & Backdrop Decoration\",\"qty\":1,\"rate\":85000}","required":false,"options":[],"order":0},{"id":"fld-di-row-2","label":"row","type":"text","value":"{\"description\":\"Mandap Decoration with Fresh Flowers\",\"qty\":1,\"rate\":65000}","required":false,"options":[],"order":1},{"id":"fld-di-row-3","label":"row","type":"text","value":"{\"description\":\"Entrance Gate & Pathway\",\"qty\":1,\"rate\":35000}","required":false,"options":[],"order":2},{"id":"fld-di-row-4","label":"row","type":"text","value":"{\"description\":\"Lighting & Ambience\",\"qty\":1,\"rate\":45000}","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":1},{"id":"sec-di-extra","title":"Additional Charges","type":"table","fields":[{"id":"fld-di-extra-1","label":"row","type":"text","value":"{\"description\":\"Overtime Setup (beyond 8 hrs)\",\"qty\":2,\"rate\":3000}","required":false,"options":[],"order":0},{"id":"fld-di-extra-2","label":"row","type":"text","value":"{\"description\":\"Last-Minute Floral Addition\",\"qty\":1,\"rate\":8000}","required":false,"options":[],"order":1}],"visible":true,"removable":true,"order":2},{"id":"sec-di-payment","title":"Payment Details","type":"info-card","fields":[{"id":"fld-di-bank","label":"Bank Name","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-di-account","label":"Account No","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-di-ifsc","label":"IFSC Code","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-di-upi","label":"UPI ID","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":true,"order":3},{"id":"sec-di-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-di-sig-client","label":"Client Signature","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-di-sig-vendor","label":"Authorized Signatory","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"elegant-purple","overrides":{"primary":"#6C3483","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'INV',
  true,
  1
);

-- ── 4. Décor Receipt ────────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222003004',
  '11111111-1111-1111-1111-111111111003',
  'Décor Payment Receipt',
  'Acknowledge advance or final payment for decoration',
  'wallet-outline',
  'receipt',
  4,
  '[{"id":"sec-dr-client","title":"Received From","type":"info-card","fields":[{"id":"fld-dr-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-dr-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-dr-event-date","label":"Event Date","type":"date","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":0},{"id":"sec-dr-payment","title":"Payment Details","type":"info-card","fields":[{"id":"fld-dr-date","label":"Payment Date","type":"date","value":"","required":true,"options":[],"order":0},{"id":"fld-dr-mode","label":"Payment Mode","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-dr-ref","label":"Transaction / Cheque Reference","type":"text","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":1},{"id":"sec-dr-amount","title":"Amount","type":"info-card","fields":[{"id":"fld-dr-amount","label":"Amount Received","type":"money","value":"","required":true,"options":[],"order":0},{"id":"fld-dr-towards","label":"Payment Towards","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-dr-balance","label":"Balance Remaining","type":"money","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":2},{"id":"sec-dr-note","title":"Notes","type":"text-block","fields":[{"id":"fld-dr-note","label":"Note","type":"multiline","value":"Thank you for your payment. This receipt confirms the amount received towards your decoration booking. The remaining balance is due before the event setup begins.","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"elegant-purple","overrides":{"primary":"#6C3483","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'RCT',
  true,
  1
);

-- ── 5. Décor Setup Checklist ────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222003005',
  '11111111-1111-1111-1111-111111111003',
  'Setup Checklist',
  'Pre-event decoration setup checklist',
  'checkbox-outline',
  'checklist',
  5,
  '[{"id":"sec-dc-venue","title":"Venue Preparation","type":"checklist","fields":[{"id":"fld-dc-v1","label":"Venue walkthrough completed and measurements confirmed","type":"text","value":"Venue walkthrough completed and measurements confirmed","required":false,"options":[],"order":0},{"id":"fld-dc-v2","label":"Electrical points and power supply verified","type":"text","value":"Electrical points and power supply verified","required":false,"options":[],"order":1},{"id":"fld-dc-v3","label":"Loading/unloading area and access route confirmed","type":"text","value":"Loading/unloading area and access route confirmed","required":false,"options":[],"order":2},{"id":"fld-dc-v4","label":"Floor protection sheets laid down","type":"text","value":"Floor protection sheets laid down","required":false,"options":[],"order":3},{"id":"fld-dc-v5","label":"Venue coordination contact confirmed on-site","type":"text","value":"Venue coordination contact confirmed on-site","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-dc-stage","title":"Stage & Mandap","type":"checklist","fields":[{"id":"fld-dc-s1","label":"Stage framework assembled and leveled","type":"text","value":"Stage framework assembled and leveled","required":false,"options":[],"order":0},{"id":"fld-dc-s2","label":"Backdrop panels and drapes installed","type":"text","value":"Backdrop panels and drapes installed","required":false,"options":[],"order":1},{"id":"fld-dc-s3","label":"Mandap pillars and canopy secured","type":"text","value":"Mandap pillars and canopy secured","required":false,"options":[],"order":2},{"id":"fld-dc-s4","label":"Fresh flower arrangements placed on stage","type":"text","value":"Fresh flower arrangements placed on stage","required":false,"options":[],"order":3},{"id":"fld-dc-s5","label":"Sofa/seating on stage arranged and dressed","type":"text","value":"Sofa/seating on stage arranged and dressed","required":false,"options":[],"order":4},{"id":"fld-dc-s6","label":"Kalash, coconut, and pooja items placed at mandap","type":"text","value":"Kalash, coconut, and pooja items placed at mandap","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":1},{"id":"sec-dc-light","title":"Lighting & Sound","type":"checklist","fields":[{"id":"fld-dc-l1","label":"Fairy lights and string lights tested","type":"text","value":"Fairy lights and string lights tested","required":false,"options":[],"order":0},{"id":"fld-dc-l2","label":"LED panels and uplighting positioned","type":"text","value":"LED panels and uplighting positioned","required":false,"options":[],"order":1},{"id":"fld-dc-l3","label":"Chandeliers hung and secured safely","type":"text","value":"Chandeliers hung and secured safely","required":false,"options":[],"order":2},{"id":"fld-dc-l4","label":"Spotlight on stage and mandap focused","type":"text","value":"Spotlight on stage and mandap focused","required":false,"options":[],"order":3},{"id":"fld-dc-l5","label":"Backup bulbs and extension cables ready","type":"text","value":"Backup bulbs and extension cables ready","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":2},{"id":"sec-dc-final","title":"Final Touches","type":"checklist","fields":[{"id":"fld-dc-f1","label":"Entrance gate and welcome board in place","type":"text","value":"Entrance gate and welcome board in place","required":false,"options":[],"order":0},{"id":"fld-dc-f2","label":"Table centrepieces arranged on all guest tables","type":"text","value":"Table centrepieces arranged on all guest tables","required":false,"options":[],"order":1},{"id":"fld-dc-f3","label":"Pathway lanterns and petals set","type":"text","value":"Pathway lanterns and petals set","required":false,"options":[],"order":2},{"id":"fld-dc-f4","label":"Car decoration ready (if applicable)","type":"text","value":"Car decoration ready (if applicable)","required":false,"options":[],"order":3},{"id":"fld-dc-f5","label":"Final walkthrough with client/family completed","type":"text","value":"Final walkthrough with client/family completed","required":false,"options":[],"order":4},{"id":"fld-dc-f6","label":"Photo of completed setup taken for records","type":"text","value":"Photo of completed setup taken for records","required":false,"options":[],"order":5}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"elegant-purple","overrides":{"primary":"#6C3483","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  NULL,
  true,
  1
);

-- ── 6. Material Challan ─────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222003006',
  '11111111-1111-1111-1111-111111111003',
  'Material Challan',
  'Delivery note for decoration materials dispatched to venue',
  'cube-outline',
  'challan',
  6,
  '[{"id":"sec-dch-delivery","title":"Delivery Information","type":"info-card","fields":[{"id":"fld-dch-event","label":"Event / Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-dch-venue","label":"Delivery Venue","type":"text","value":"","required":true,"options":[],"order":1},{"id":"fld-dch-date","label":"Dispatch Date","type":"date","value":"","required":true,"options":[],"order":2},{"id":"fld-dch-vehicle","label":"Vehicle No","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-dch-driver","label":"Driver / Delivery Person","type":"text","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-dch-materials","title":"Materials Dispatched","type":"table","fields":[{"id":"fld-dch-row-1","label":"row","type":"text","value":"{\"description\":\"Red Rose Bundles (50 stems each)\",\"qty\":10,\"rate\":800}","required":false,"options":[],"order":0},{"id":"fld-dch-row-2","label":"row","type":"text","value":"{\"description\":\"White Drape Fabric (meters)\",\"qty\":50,\"rate\":120}","required":false,"options":[],"order":1},{"id":"fld-dch-row-3","label":"row","type":"text","value":"{\"description\":\"Golden Pillar Props\",\"qty\":6,\"rate\":2500}","required":false,"options":[],"order":2},{"id":"fld-dch-row-4","label":"row","type":"text","value":"{\"description\":\"LED Fairy Light Strings (20m)\",\"qty\":8,\"rate\":600}","required":false,"options":[],"order":3},{"id":"fld-dch-row-5","label":"row","type":"text","value":"{\"description\":\"Crystal Chandeliers\",\"qty\":4,\"rate\":3500}","required":false,"options":[],"order":4},{"id":"fld-dch-row-6","label":"row","type":"text","value":"{\"description\":\"Marigold Garlands (bundles)\",\"qty\":20,\"rate\":250}","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":1},{"id":"sec-dch-condition","title":"Condition Notes","type":"text-block","fields":[{"id":"fld-dch-note","label":"Condition","type":"multiline","value":"All items dispatched in good condition. Any damage during transit or at venue must be reported immediately upon receipt.","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":2},{"id":"sec-dch-received","title":"Received By","type":"info-card","fields":[{"id":"fld-dch-recv-name","label":"Received By (Name)","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-dch-recv-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-dch-recv-date","label":"Date & Time of Receipt","type":"text","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":3},{"id":"sec-dch-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-dch-sig-recv","label":"Receiver Signature","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-dch-sig-dispatch","label":"Dispatcher Signature","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"elegant-purple","overrides":{"primary":"#6C3483","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'CHL',
  true,
  1
);

-- ── 7. Décor Feedback ───────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222003007',
  '11111111-1111-1111-1111-111111111003',
  'Décor Feedback',
  'Post-event client feedback for decoration services',
  'chatbox-ellipses-outline',
  'feedback',
  7,
  '[{"id":"sec-df-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-df-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-df-event-date","label":"Event Date","type":"date","value":"","required":false,"options":[],"order":1},{"id":"fld-df-venue","label":"Venue","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-df-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-df-quality","title":"Décor Quality","type":"info-card","fields":[{"id":"fld-df-stage","label":"Stage & Mandap Setup","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-df-flowers","label":"Flower Freshness & Arrangement","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-df-lighting","label":"Lighting & Ambience","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-df-entrance","label":"Entrance & Pathway","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-df-overall","label":"Overall Décor Rating (1-10)","type":"number","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-df-coordination","title":"Coordination & Service","type":"info-card","fields":[{"id":"fld-df-punctuality","label":"Punctuality of Setup Team","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-df-communication","label":"Communication & Responsiveness","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-df-cleanup","label":"Post-Event Cleanup","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-df-recommend","label":"Would You Recommend Us?","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":2},{"id":"sec-df-comments","title":"Additional Comments","type":"text-block","fields":[{"id":"fld-df-comment","label":"Comments","type":"multiline","value":"","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"elegant-purple","overrides":{"primary":"#6C3483","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  NULL,
  true,
  1
);


-- ════════════════════════════════════════════════
-- ██  WEDDING PLANNING PACK  (11111111-1111-1111-1111-111111111004)
-- ════════════════════════════════════════════════

-- ── 1. Planning Quotation ───────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222004001',
  '11111111-1111-1111-1111-111111111004',
  'Planning Quotation',
  'Comprehensive wedding planning package quote',
  'calculator-outline',
  'quotation',
  1,
  '[{"id":"sec-wpq-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-wpq-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-wpq-partner","label":"Partner Name","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpq-wedding-date","label":"Wedding Date","type":"date","value":"","required":true,"options":[],"order":2},{"id":"fld-wpq-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":3},{"id":"fld-wpq-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":4},{"id":"fld-wpq-city","label":"City","type":"text","value":"","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":0},{"id":"sec-wpq-packages","title":"Planning Packages","type":"table","fields":[{"id":"fld-wpq-row-1","label":"row","type":"text","value":"{\"description\":\"Full Wedding Planning (end-to-end, 3+ months coordination)\",\"qty\":1,\"rate\":350000}","required":false,"options":[],"order":0},{"id":"fld-wpq-row-2","label":"row","type":"text","value":"{\"description\":\"Day-of Coordination (event day management only)\",\"qty\":1,\"rate\":75000}","required":false,"options":[],"order":1},{"id":"fld-wpq-row-3","label":"row","type":"text","value":"{\"description\":\"Partial Planning (vendor selection & timeline only)\",\"qty\":1,\"rate\":150000}","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":1},{"id":"sec-wpq-vendor","title":"Vendor Management Services","type":"table","fields":[{"id":"fld-wpq-v1","label":"row","type":"text","value":"{\"description\":\"Vendor Shortlisting & Negotiation (up to 10 vendors)\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":0},{"id":"fld-wpq-v2","label":"row","type":"text","value":"{\"description\":\"Venue Scouting & Booking Assistance\",\"qty\":1,\"rate\":15000}","required":false,"options":[],"order":1},{"id":"fld-wpq-v3","label":"row","type":"text","value":"{\"description\":\"Guest Management & RSVP Tracking (up to 500 guests)\",\"qty\":1,\"rate\":20000}","required":false,"options":[],"order":2}],"visible":true,"removable":true,"order":2},{"id":"sec-wpq-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-wpq-term-1","label":"Term","type":"multiline","value":"Planning fee is for coordination and management services only; vendor costs are billed separately.","required":false,"options":[],"order":0},{"id":"fld-wpq-term-2","label":"Term","type":"multiline","value":"40% advance is required to begin planning; 30% due 30 days before the wedding; balance on event day.","required":false,"options":[],"order":1},{"id":"fld-wpq-term-3","label":"Term","type":"multiline","value":"Any travel or accommodation for the planning team for outstation weddings will be arranged by the client.","required":false,"options":[],"order":2},{"id":"fld-wpq-term-4","label":"Term","type":"multiline","value":"Postponement requests must be made in writing at least 60 days before the wedding date.","required":false,"options":[],"order":3},{"id":"fld-wpq-term-5","label":"Term","type":"multiline","value":"The planner will provide up to 3 vendor options per category for the client to choose from.","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":3},{"id":"sec-wpq-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-wpq-sig-client","label":"Client Signature","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpq-sig-planner","label":"Wedding Planner","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"classic-blue","overrides":{"primary":"#1A5276","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'QT',
  true,
  1
);

-- ── 2. Planning Agreement ───────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222004002',
  '11111111-1111-1111-1111-111111111004',
  'Planning Agreement',
  'Service agreement for wedding planning & coordination',
  'document-text-outline',
  'agreement',
  2,
  '[{"id":"sec-wpa-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-wpa-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-wpa-partner","label":"Partner Name","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpa-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":2},{"id":"fld-wpa-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":3},{"id":"fld-wpa-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-wpa-wedding","title":"Wedding & Vendor Details","type":"info-card","fields":[{"id":"fld-wpa-date","label":"Wedding Date","type":"date","value":"","required":true,"options":[],"order":0},{"id":"fld-wpa-venue","label":"Venue","type":"text","value":"","required":true,"options":[],"order":1},{"id":"fld-wpa-guests","label":"Expected Guest Count","type":"number","value":"","required":false,"options":[],"order":2},{"id":"fld-wpa-events","label":"No. of Events (Mehendi, Sangeet, Wedding, Reception)","type":"number","value":"","required":false,"options":[],"order":3},{"id":"fld-wpa-city","label":"Wedding City","type":"text","value":"","required":false,"options":[],"order":4},{"id":"fld-wpa-ven-cat","label":"Vendor Categories Managed","type":"text","value":"","required":false,"options":[],"order":5},{"id":"fld-wpa-ven-count","label":"Total Vendors to Coordinate","type":"number","value":"","required":false,"options":[],"order":6},{"id":"fld-wpa-ven-budget","label":"Estimated Vendor Budget","type":"money","value":"","required":false,"options":[],"order":7}],"visible":true,"removable":false,"order":1},{"id":"sec-wpa-scope","title":"Planning Scope","type":"table","fields":[{"id":"fld-wpa-row-1","label":"row","type":"text","value":"{\"description\":\"Complete Wedding Planning & Design\",\"qty\":1,\"rate\":350000}","required":false,"options":[],"order":0},{"id":"fld-wpa-row-2","label":"row","type":"text","value":"{\"description\":\"Day-of Event Management (per event)\",\"qty\":3,\"rate\":25000}","required":false,"options":[],"order":1},{"id":"fld-wpa-row-3","label":"row","type":"text","value":"{\"description\":\"Guest Coordination & Hospitality Management\",\"qty\":1,\"rate\":20000}","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":2},{"id":"sec-wpa-payment","title":"Payment Schedule","type":"info-card","fields":[{"id":"fld-wpa-total","label":"Total Planning Fee","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-wpa-advance","label":"Advance (40%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-wpa-mid","label":"Mid Payment (30%) — 30 days before","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-wpa-final","label":"Final Payment (30%) — Event day","type":"money","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":3},{"id":"sec-wpa-terms","title":"Terms & Conditions","type":"terms-list","fields":[{"id":"fld-wpa-term-1","label":"Term","type":"multiline","value":"This agreement covers planning and coordination services only; all vendor payments are the client''s responsibility.","required":false,"options":[],"order":0},{"id":"fld-wpa-term-2","label":"Term","type":"multiline","value":"Cancellation within 30 days of the wedding will forfeit the full advance amount.","required":false,"options":[],"order":1},{"id":"fld-wpa-term-3","label":"Term","type":"multiline","value":"The planner will assign a dedicated coordinator who will be the single point of contact.","required":false,"options":[],"order":2},{"id":"fld-wpa-term-4","label":"Term","type":"multiline","value":"Any additional events beyond the agreed scope will be charged at Rs. 25,000 per event.","required":false,"options":[],"order":3},{"id":"fld-wpa-term-5","label":"Term","type":"multiline","value":"Client must provide final guest list and seating preferences at least 15 days before the wedding.","required":false,"options":[],"order":4}],"visible":true,"removable":true,"order":4},{"id":"sec-wpa-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-wpa-sig-client","label":"Client Signature","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpa-sig-planner","label":"Wedding Planner","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":5}]'::jsonb,
  '{"presetId":"classic-blue","overrides":{"primary":"#1A5276","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'AGR',
  true,
  1
);

-- ── 3. Planning Invoice ─────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222004003',
  '11111111-1111-1111-1111-111111111004',
  'Planning Invoice',
  'Tax invoice for wedding planning services',
  'receipt-outline',
  'invoice',
  3,
  '[{"id":"sec-wpi-client","title":"Bill To","type":"info-card","fields":[{"id":"fld-wpi-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-wpi-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":1},{"id":"fld-wpi-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":2},{"id":"fld-wpi-gstin","label":"GSTIN","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-wpi-services","title":"Services Delivered","type":"table","fields":[{"id":"fld-wpi-row-1","label":"row","type":"text","value":"{\"description\":\"Full Wedding Planning & Coordination\",\"qty\":1,\"rate\":350000}","required":false,"options":[],"order":0},{"id":"fld-wpi-row-2","label":"row","type":"text","value":"{\"description\":\"Day-of Management — Mehendi Night\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":1},{"id":"fld-wpi-row-3","label":"row","type":"text","value":"{\"description\":\"Day-of Management — Sangeet\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":2},{"id":"fld-wpi-row-4","label":"row","type":"text","value":"{\"description\":\"Day-of Management — Wedding & Reception\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":1},{"id":"sec-wpi-vendor","title":"Vendor Payments Handled","type":"table","fields":[{"id":"fld-wpi-vp1","label":"row","type":"text","value":"{\"description\":\"Decorator (coordinated & paid on behalf)\",\"qty\":1,\"rate\":230000}","required":false,"options":[],"order":0},{"id":"fld-wpi-vp2","label":"row","type":"text","value":"{\"description\":\"Caterer (coordinated & paid on behalf)\",\"qty\":1,\"rate\":450000}","required":false,"options":[],"order":1},{"id":"fld-wpi-vp3","label":"row","type":"text","value":"{\"description\":\"Photographer (coordinated & paid on behalf)\",\"qty\":1,\"rate\":120000}","required":false,"options":[],"order":2}],"visible":true,"removable":true,"order":2},{"id":"sec-wpi-payment","title":"Payment Details","type":"info-card","fields":[{"id":"fld-wpi-bank","label":"Bank Name","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpi-account","label":"Account No","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpi-ifsc","label":"IFSC Code","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-wpi-upi","label":"UPI ID","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":true,"order":3},{"id":"sec-wpi-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-wpi-sig-client","label":"Client Signature","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpi-sig-planner","label":"Authorized Signatory","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"classic-blue","overrides":{"primary":"#1A5276","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'INV',
  true,
  1
);

-- ── 4. Planning Receipt ─────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222004004',
  '11111111-1111-1111-1111-111111111004',
  'Planning Payment Receipt',
  'Acknowledge payment towards wedding planning services',
  'wallet-outline',
  'receipt',
  4,
  '[{"id":"sec-wpr-client","title":"Received From","type":"info-card","fields":[{"id":"fld-wpr-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-wpr-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-wpr-wedding-date","label":"Wedding Date","type":"date","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":0},{"id":"sec-wpr-payment","title":"Payment Details","type":"info-card","fields":[{"id":"fld-wpr-date","label":"Payment Date","type":"date","value":"","required":true,"options":[],"order":0},{"id":"fld-wpr-mode","label":"Payment Mode","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpr-ref","label":"Transaction / Cheque Reference","type":"text","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":1},{"id":"sec-wpr-amount","title":"Amount","type":"info-card","fields":[{"id":"fld-wpr-amount","label":"Amount Received","type":"money","value":"","required":true,"options":[],"order":0},{"id":"fld-wpr-towards","label":"Payment Towards","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpr-balance","label":"Balance Remaining","type":"money","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":2},{"id":"sec-wpr-note","title":"Notes","type":"text-block","fields":[{"id":"fld-wpr-note","label":"Note","type":"multiline","value":"Thank you for your payment. This receipt confirms the amount received towards your wedding planning engagement. Please retain this for your records.","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"classic-blue","overrides":{"primary":"#1A5276","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'RCT',
  true,
  1
);

-- ── 5. Event Day Checklist ──────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222004005',
  '11111111-1111-1111-1111-111111111004',
  'Event Day Checklist',
  'Comprehensive wedding day management checklist',
  'checkbox-outline',
  'checklist',
  5,
  '[{"id":"sec-wpc-morning","title":"Morning Preparation","type":"checklist","fields":[{"id":"fld-wpc-m1","label":"Venue access confirmed and keys/codes collected","type":"text","value":"Venue access confirmed and keys/codes collected","required":false,"options":[],"order":0},{"id":"fld-wpc-m2","label":"All vendor arrival times confirmed via call/WhatsApp","type":"text","value":"All vendor arrival times confirmed via call/WhatsApp","required":false,"options":[],"order":1},{"id":"fld-wpc-m3","label":"Bridal suite / getting-ready room prepared","type":"text","value":"Bridal suite / getting-ready room prepared","required":false,"options":[],"order":2},{"id":"fld-wpc-m4","label":"Makeup artist and hairstylist on schedule","type":"text","value":"Makeup artist and hairstylist on schedule","required":false,"options":[],"order":3},{"id":"fld-wpc-m5","label":"Bridal outfit, jewellery, and accessories laid out","type":"text","value":"Bridal outfit, jewellery, and accessories laid out","required":false,"options":[],"order":4},{"id":"fld-wpc-m6","label":"Groom''s outfit and sehra/pagdi ready","type":"text","value":"Groom''s outfit and sehra/pagdi ready","required":false,"options":[],"order":5},{"id":"fld-wpc-m7","label":"Photographer briefed on key moments and shot list","type":"text","value":"Photographer briefed on key moments and shot list","required":false,"options":[],"order":6}],"visible":true,"removable":false,"order":0},{"id":"sec-wpc-ceremony","title":"Ceremony","type":"checklist","fields":[{"id":"fld-wpc-c1","label":"Mandap decoration complete and pandit items placed","type":"text","value":"Mandap decoration complete and pandit items placed","required":false,"options":[],"order":0},{"id":"fld-wpc-c2","label":"Baraat arrival logistics arranged (band, ghodi, DJ)","type":"text","value":"Baraat arrival logistics arranged (band, ghodi, DJ)","required":false,"options":[],"order":1},{"id":"fld-wpc-c3","label":"Welcome drinks and snacks station for baraat guests","type":"text","value":"Welcome drinks and snacks station for baraat guests","required":false,"options":[],"order":2},{"id":"fld-wpc-c4","label":"Jaimala stage and varmala ready","type":"text","value":"Jaimala stage and varmala ready","required":false,"options":[],"order":3},{"id":"fld-wpc-c5","label":"Sound system tested for mantras and announcements","type":"text","value":"Sound system tested for mantras and announcements","required":false,"options":[],"order":4},{"id":"fld-wpc-c6","label":"Phera fire setup (havan kund) safety-checked","type":"text","value":"Phera fire setup (havan kund) safety-checked","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":1},{"id":"sec-wpc-reception","title":"Reception","type":"checklist","fields":[{"id":"fld-wpc-r1","label":"Stage for couple ready with seating and backdrop","type":"text","value":"Stage for couple ready with seating and backdrop","required":false,"options":[],"order":0},{"id":"fld-wpc-r2","label":"DJ/band sound check completed","type":"text","value":"DJ/band sound check completed","required":false,"options":[],"order":1},{"id":"fld-wpc-r3","label":"Buffet/food counters set up and caterer briefed","type":"text","value":"Buffet/food counters set up and caterer briefed","required":false,"options":[],"order":2},{"id":"fld-wpc-r4","label":"Guest seating arrangement and name cards placed","type":"text","value":"Guest seating arrangement and name cards placed","required":false,"options":[],"order":3},{"id":"fld-wpc-r5","label":"Gift table and guest book station arranged","type":"text","value":"Gift table and guest book station arranged","required":false,"options":[],"order":4},{"id":"fld-wpc-r6","label":"Cake cutting area prepared (if applicable)","type":"text","value":"Cake cutting area prepared (if applicable)","required":false,"options":[],"order":5}],"visible":true,"removable":false,"order":2},{"id":"sec-wpc-vidaai","title":"Departure & Vidaai","type":"checklist","fields":[{"id":"fld-wpc-d1","label":"Bridal departure outfit and accessories ready","type":"text","value":"Bridal departure outfit and accessories ready","required":false,"options":[],"order":0},{"id":"fld-wpc-d2","label":"Vidaai car decorated and parked at exit","type":"text","value":"Vidaai car decorated and parked at exit","required":false,"options":[],"order":1},{"id":"fld-wpc-d3","label":"Bride''s personal belongings packed and loaded","type":"text","value":"Bride''s personal belongings packed and loaded","required":false,"options":[],"order":2},{"id":"fld-wpc-d4","label":"Gifts and shagun envelopes collected and secured","type":"text","value":"Gifts and shagun envelopes collected and secured","required":false,"options":[],"order":3},{"id":"fld-wpc-d5","label":"Final headcount and vendor settlement confirmed","type":"text","value":"Final headcount and vendor settlement confirmed","required":false,"options":[],"order":4},{"id":"fld-wpc-d6","label":"Venue handover and cleanup coordination done","type":"text","value":"Venue handover and cleanup coordination done","required":false,"options":[],"order":5}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"classic-blue","overrides":{"primary":"#1A5276","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  NULL,
  true,
  1
);

-- ── 6. Vendor Challan ───────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222004006',
  '11111111-1111-1111-1111-111111111004',
  'Vendor Challan',
  'Delivery and handover note for vendor items & services',
  'cube-outline',
  'challan',
  6,
  '[{"id":"sec-wpch-event","title":"Event Information","type":"info-card","fields":[{"id":"fld-wpch-client","label":"Client / Couple Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-wpch-event","label":"Event Name","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpch-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":2},{"id":"fld-wpch-venue","label":"Venue","type":"text","value":"","required":true,"options":[],"order":3},{"id":"fld-wpch-vendor","label":"Vendor Name","type":"text","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":0},{"id":"sec-wpch-items","title":"Vendor Items / Services","type":"table","fields":[{"id":"fld-wpch-row-1","label":"row","type":"text","value":"{\"description\":\"Welcome Drinks & Mocktail Station Setup\",\"qty\":1,\"rate\":25000}","required":false,"options":[],"order":0},{"id":"fld-wpch-row-2","label":"row","type":"text","value":"{\"description\":\"Live Chaat Counter (serves 200 guests)\",\"qty\":1,\"rate\":35000}","required":false,"options":[],"order":1},{"id":"fld-wpch-row-3","label":"row","type":"text","value":"{\"description\":\"DJ Sound System with 4 Speakers + Subwoofer\",\"qty\":1,\"rate\":30000}","required":false,"options":[],"order":2},{"id":"fld-wpch-row-4","label":"row","type":"text","value":"{\"description\":\"Photo Booth Props & Backdrop\",\"qty\":1,\"rate\":15000}","required":false,"options":[],"order":3},{"id":"fld-wpch-row-5","label":"row","type":"text","value":"{\"description\":\"Mehendi Artist Team (4 artists, 6 hours)\",\"qty\":1,\"rate\":40000}","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-wpch-status","title":"Status & Notes","type":"text-block","fields":[{"id":"fld-wpch-status","label":"Status","type":"multiline","value":"All items and services listed above have been dispatched/arranged as per the agreed scope. Please verify on receipt and report any discrepancies immediately.","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":2},{"id":"sec-wpch-received","title":"Received By","type":"info-card","fields":[{"id":"fld-wpch-recv-name","label":"Received By (Name)","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpch-recv-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":1},{"id":"fld-wpch-recv-time","label":"Date & Time of Receipt","type":"text","value":"","required":false,"options":[],"order":2}],"visible":true,"removable":false,"order":3},{"id":"sec-wpch-sig","title":"Signatures","type":"signature-row","fields":[{"id":"fld-wpch-sig-recv","label":"Venue / Client Representative","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpch-sig-planner","label":"Wedding Planner","type":"text","value":"","required":false,"options":[],"order":1}],"visible":true,"removable":false,"order":4}]'::jsonb,
  '{"presetId":"classic-blue","overrides":{"primary":"#1A5276","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  'CHL',
  true,
  1
);

-- ── 7. Planning Feedback ────────────────────────
INSERT INTO public.template_definitions (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222004007',
  '11111111-1111-1111-1111-111111111004',
  'Planning Feedback',
  'Post-wedding client feedback for planning services',
  'chatbox-ellipses-outline',
  'feedback',
  7,
  '[{"id":"sec-wpf-client","title":"Client Information","type":"info-card","fields":[{"id":"fld-wpf-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-wpf-wedding-date","label":"Wedding Date","type":"date","value":"","required":false,"options":[],"order":1},{"id":"fld-wpf-venue","label":"Venue","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-wpf-phone","label":"Phone","type":"phone","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":0},{"id":"sec-wpf-quality","title":"Planning Quality","type":"info-card","fields":[{"id":"fld-wpf-timeline","label":"Timeline & Schedule Management","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpf-budget","label":"Budget Management","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpf-creativity","label":"Creativity & Design Ideas","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-wpf-dayof","label":"Day-of Coordination","type":"text","value":"","required":false,"options":[],"order":3},{"id":"fld-wpf-overall","label":"Overall Planning Rating (1-10)","type":"number","value":"","required":false,"options":[],"order":4}],"visible":true,"removable":false,"order":1},{"id":"sec-wpf-vendor","title":"Vendor Management","type":"info-card","fields":[{"id":"fld-wpf-selection","label":"Vendor Selection & Options","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-wpf-coordination","label":"Vendor Coordination on Event Day","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-wpf-negotiation","label":"Pricing & Negotiation","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-wpf-recommend","label":"Would You Recommend Us?","type":"text","value":"","required":false,"options":[],"order":3}],"visible":true,"removable":false,"order":2},{"id":"sec-wpf-comments","title":"Additional Comments","type":"text-block","fields":[{"id":"fld-wpf-comment","label":"Comments","type":"multiline","value":"","required":false,"options":[],"order":0}],"visible":true,"removable":true,"order":3}]'::jsonb,
  '{"presetId":"classic-blue","overrides":{"primary":"#1A5276","accent":"#D4A574","headingFont":"Playfair Display"}}'::jsonb,
  NULL,
  true,
  1
);


-- ═══════════════════════════════════════════════
-- PART 2C: Template Definitions — Makeup & DJ
-- ═══════════════════════════════════════════════

-- =============================================
-- SEED: Template Definitions — Makeup & Mehendi + DJ & Entertainment
-- =============================================
-- Fixed UUIDs for reproducibility.
-- Run AFTER 01-industry-packs.sql.
--
-- Pack IDs:
--   Makeup & Mehendi:   11111111-1111-1111-1111-111111111005
--   DJ & Entertainment: 11111111-1111-1111-1111-111111111006


-- ═══════════════════════════════════════════════
-- PACK 5 — Makeup & Mehendi
-- Theme: Rose-Pink (#C2185B / #F8BBD0 / Playfair Display)
-- ═══════════════════════════════════════════════

-- ── 5.1 Service Quotation ────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222005001',
  '11111111-1111-1111-1111-111111111005',
  'Service Quotation',
  'Bridal makeup & mehendi package quote',
  'color-palette-outline',
  'quotation',
  1,
  '[{"id":"sec-mq-client","title":"Client Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-mq-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-mq-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-mq-venue","label":"Getting Ready Venue","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-mq-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":3},{"id":"fld-mq-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":4}]},{"id":"sec-mq-bridal","title":"Bridal Makeup Packages","type":"table","order":1,"visible":true,"removable":false,"columns":[{"id":"col-desc","label":"Package / Service","type":"text","width":40},{"id":"col-details","label":"Details","type":"text","width":30},{"id":"col-qty","label":"Qty","type":"number","width":10},{"id":"col-rate","label":"Rate (INR)","type":"money","width":20}],"rows":[{"id":"row-mq-1","values":{"col-desc":"HD Bridal Makeup","col-details":"HD base, airbrush finish, false lashes, hairstyling","col-qty":"1","col-rate":"25000"}},{"id":"row-mq-2","values":{"col-desc":"Airbrush Bridal Makeup","col-details":"Full airbrush base, contouring, eye makeup, hairstyling","col-qty":"1","col-rate":"35000"}},{"id":"row-mq-3","values":{"col-desc":"Engagement / Reception Look","col-details":"Party makeup with hairstyling","col-qty":"1","col-rate":"12000"}},{"id":"row-mq-4","values":{"col-desc":"Family Member Makeup","col-details":"HD makeup with basic hairstyling","col-qty":"1","col-rate":"5000"}}]},{"id":"sec-mq-mehendi","title":"Mehendi Services","type":"table","order":2,"visible":true,"removable":true,"columns":[{"id":"col-desc","label":"Service","type":"text","width":40},{"id":"col-details","label":"Coverage","type":"text","width":30},{"id":"col-qty","label":"Qty","type":"number","width":10},{"id":"col-rate","label":"Rate (INR)","type":"money","width":20}],"rows":[{"id":"row-mm-1","values":{"col-desc":"Bridal Full Mehendi","col-details":"Both hands up to elbow, both feet up to ankle, portrait design","col-qty":"1","col-rate":"15000"}},{"id":"row-mm-2","values":{"col-desc":"Half Hand Mehendi (Guest)","col-details":"One side palm + back, basic design","col-qty":"1","col-rate":"500"}},{"id":"row-mm-3","values":{"col-desc":"Full Hand Mehendi (Guest)","col-details":"Both hands front + back","col-qty":"1","col-rate":"1000"}}]},{"id":"sec-mq-addons","title":"Add-Ons","type":"table","order":3,"visible":true,"removable":true,"columns":[{"id":"col-desc","label":"Add-On","type":"text","width":50},{"id":"col-qty","label":"Qty","type":"number","width":15},{"id":"col-rate","label":"Rate (INR)","type":"money","width":20}],"rows":[{"id":"row-ma-1","values":{"col-desc":"Pre-bridal skincare session (3 sessions)","col-qty":"1","col-rate":"8000"}},{"id":"row-ma-2","values":{"col-desc":"Draping / Dupatta setting","col-qty":"1","col-rate":"2000"}},{"id":"row-ma-3","values":{"col-desc":"Nail art (per person)","col-qty":"1","col-rate":"1500"}}]},{"id":"sec-mq-terms","title":"Terms & Conditions","type":"terms-list","order":4,"visible":true,"removable":true,"terms":[{"title":"Advance Payment","body":"50% advance is required at the time of booking to confirm the date. Balance is due on the day of the event."},{"title":"Travel & Stay","body":"Travel charges apply for venues beyond 25 km from the studio. Accommodation and meals to be arranged by the client for outstation events."},{"title":"Trial Session","body":"One complimentary bridal trial session is included with the bridal package. Additional trials are charged at INR 3,000 each."},{"title":"Cancellation","body":"Cancellations made within 7 days of the event will forfeit the advance amount. Rescheduling is allowed once at no extra charge."},{"title":"Products","body":"All products used are branded and skin-safe (MAC, Bobbi Brown, Kryolan). Any specific product requests must be communicated at the time of booking."}]},{"id":"sec-mq-sig","title":"Signatures","type":"signature-row","order":5,"visible":true,"removable":false,"fields":[{"id":"fld-mq-sig-artist","label":"Makeup Artist","type":"signature","value":"","order":0},{"id":"fld-mq-sig-client","label":"Client","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"rose-pink","overrides":{"primary":"#C2185B","accent":"#F8BBD0","headingFont":"Playfair Display","bodyFont":"Poppins","borderStyle":"royal","headerStyle":"monogram"}}'::jsonb,
  'QT',
  true,
  1
);

-- ── 5.2 Booking Agreement ────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222005002',
  '11111111-1111-1111-1111-111111111005',
  'Booking Agreement',
  'Service agreement for bridal makeup & mehendi',
  'document-text-outline',
  'agreement',
  2,
  '[{"id":"sec-ma-client","title":"Client Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-ma-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-ma-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":1},{"id":"fld-ma-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":2},{"id":"fld-ma-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":3}]},{"id":"sec-ma-event","title":"Event Details","type":"info-card","order":1,"visible":true,"removable":false,"fields":[{"id":"fld-ma-event-type","label":"Event Type","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-ma-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-ma-venue","label":"Getting Ready Venue","type":"text","value":"","required":true,"options":[],"order":2},{"id":"fld-ma-time","label":"Reporting Time","type":"text","value":"","required":true,"options":[],"order":3}]},{"id":"sec-ma-services","title":"Services Booked","type":"table","order":2,"visible":true,"removable":false,"columns":[{"id":"col-service","label":"Service","type":"text","width":35},{"id":"col-persons","label":"Persons","type":"number","width":15},{"id":"col-rate","label":"Rate (INR)","type":"money","width":20},{"id":"col-total","label":"Total (INR)","type":"money","width":20}],"rows":[{"id":"row-ms-1","values":{"col-service":"Bridal Airbrush Makeup + Hairstyling","col-persons":"1","col-rate":"35000","col-total":"35000"}},{"id":"row-ms-2","values":{"col-service":"Bridal Full Mehendi","col-persons":"1","col-rate":"15000","col-total":"15000"}},{"id":"row-ms-3","values":{"col-service":"Family Makeup","col-persons":"4","col-rate":"5000","col-total":"20000"}}]},{"id":"sec-ma-artist","title":"Artist Assignment","type":"info-card","order":3,"visible":true,"removable":true,"fields":[{"id":"fld-ma-lead","label":"Lead Makeup Artist","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-ma-asst","label":"Assistant Artist","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-ma-mehendi-artist","label":"Mehendi Artist","type":"text","value":"","required":false,"options":[],"order":2}]},{"id":"sec-ma-payment","title":"Payment Schedule","type":"table","order":4,"visible":true,"removable":false,"columns":[{"id":"col-milestone","label":"Milestone","type":"text","width":40},{"id":"col-pct","label":"%","type":"number","width":15},{"id":"col-amount","label":"Amount (INR)","type":"money","width":25},{"id":"col-due","label":"Due Date","type":"text","width":20}],"rows":[{"id":"row-mp-1","values":{"col-milestone":"Booking Advance","col-pct":"50","col-amount":"35000","col-due":"At booking"}},{"id":"row-mp-2","values":{"col-milestone":"Balance Payment","col-pct":"50","col-amount":"35000","col-due":"On event day"}}]},{"id":"sec-ma-terms","title":"Terms & Conditions","type":"terms-list","order":5,"visible":true,"removable":true,"terms":[{"title":"Scope of Work","body":"Services listed above are confirmed and agreed upon. Any additional services requested on the event day will be charged separately."},{"title":"Punctuality","body":"The artist will report at the agreed time. Client must ensure the getting-ready area is well-lit and has a large mirror and power supply."},{"title":"Cancellation Policy","body":"Cancellations within 15 days of the event forfeit the advance. Postponement is allowed once subject to artist availability."},{"title":"Force Majeure","body":"Neither party shall be held liable for failure to perform due to unforeseen circumstances beyond reasonable control."}]},{"id":"sec-ma-sig","title":"Signatures","type":"signature-row","order":6,"visible":true,"removable":false,"fields":[{"id":"fld-ma-sig-artist","label":"Makeup Artist / Studio","type":"signature","value":"","order":0},{"id":"fld-ma-sig-client","label":"Client","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"rose-pink","overrides":{"primary":"#C2185B","accent":"#F8BBD0","headingFont":"Playfair Display","bodyFont":"Poppins","borderStyle":"royal","headerStyle":"monogram"}}'::jsonb,
  'AGR',
  true,
  1
);

-- ── 5.3 Invoice ──────────────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222005003',
  '11111111-1111-1111-1111-111111111005',
  'Invoice',
  'Service invoice for makeup & mehendi work',
  'receipt-outline',
  'invoice',
  3,
  '[{"id":"sec-mi-client","title":"Bill To","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-mi-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-mi-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":1},{"id":"fld-mi-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":2},{"id":"fld-mi-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":3},{"id":"fld-mi-gstin","label":"GSTIN (if applicable)","type":"text","value":"","required":false,"options":[],"order":4}]},{"id":"sec-mi-services","title":"Services Provided","type":"table","order":1,"visible":true,"removable":false,"columns":[{"id":"col-desc","label":"Service Description","type":"text","width":40},{"id":"col-date","label":"Date","type":"text","width":15},{"id":"col-qty","label":"Qty","type":"number","width":10},{"id":"col-rate","label":"Rate (INR)","type":"money","width":15},{"id":"col-total","label":"Total (INR)","type":"money","width":15}],"rows":[{"id":"row-mi-1","values":{"col-desc":"Bridal Airbrush Makeup + Hairstyling","col-date":"","col-qty":"1","col-rate":"35000","col-total":"35000"}},{"id":"row-mi-2","values":{"col-desc":"Bridal Full Mehendi","col-date":"","col-qty":"1","col-rate":"15000","col-total":"15000"}},{"id":"row-mi-3","values":{"col-desc":"Family Makeup (4 persons)","col-date":"","col-qty":"4","col-rate":"5000","col-total":"20000"}}]},{"id":"sec-mi-products","title":"Products Used","type":"table","order":2,"visible":true,"removable":true,"columns":[{"id":"col-product","label":"Product / Brand","type":"text","width":45},{"id":"col-qty","label":"Qty","type":"number","width":15},{"id":"col-charge","label":"Charge (INR)","type":"money","width":20}],"rows":[{"id":"row-mp-1","values":{"col-product":"MAC Studio Fix Foundation","col-qty":"1","col-charge":"Included"}},{"id":"row-mp-2","values":{"col-product":"Kryolan TV Paint Stick","col-qty":"1","col-charge":"Included"}},{"id":"row-mp-3","values":{"col-product":"Premium False Lashes (client request)","col-qty":"2","col-charge":"1500"}}]},{"id":"sec-mi-totals","title":"Totals","type":"info-card","order":3,"visible":true,"removable":false,"fields":[{"id":"fld-mi-subtotal","label":"Subtotal","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-mi-gst","label":"GST (18%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-mi-discount","label":"Discount","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-mi-total","label":"Grand Total","type":"money","value":"","required":true,"options":[],"order":3},{"id":"fld-mi-advance","label":"Advance Paid","type":"money","value":"","required":false,"options":[],"order":4},{"id":"fld-mi-balance","label":"Balance Due","type":"money","value":"","required":true,"options":[],"order":5}]},{"id":"sec-mi-payment","title":"Payment Information","type":"info-card","order":4,"visible":true,"removable":true,"fields":[{"id":"fld-mi-bank","label":"Bank Name","type":"text","value":"","required":false,"options":[],"order":0},{"id":"fld-mi-account","label":"Account No","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-mi-ifsc","label":"IFSC Code","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-mi-upi","label":"UPI ID","type":"text","value":"","required":false,"options":[],"order":3}]},{"id":"sec-mi-sig","title":"Signatures","type":"signature-row","order":5,"visible":true,"removable":false,"fields":[{"id":"fld-mi-sig-artist","label":"Makeup Artist / Studio","type":"signature","value":"","order":0},{"id":"fld-mi-sig-client","label":"Client","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"rose-pink","overrides":{"primary":"#C2185B","accent":"#F8BBD0","headingFont":"Playfair Display","bodyFont":"Poppins","borderStyle":"royal","headerStyle":"monogram"}}'::jsonb,
  'INV',
  true,
  1
);

-- ── 5.4 Receipt ──────────────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222005004',
  '11111111-1111-1111-1111-111111111005',
  'Payment Receipt',
  'Acknowledge advance or final payment',
  'wallet-outline',
  'receipt',
  4,
  '[{"id":"sec-mr-client","title":"Received From","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-mr-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-mr-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":1},{"id":"fld-mr-event-date","label":"Event Date","type":"date","value":"","required":false,"options":[],"order":2}]},{"id":"sec-mr-payment","title":"Payment Details","type":"info-card","order":1,"visible":true,"removable":false,"fields":[{"id":"fld-mr-date","label":"Payment Date","type":"date","value":"","required":true,"options":[],"order":0},{"id":"fld-mr-method","label":"Payment Method","type":"text","value":"","required":true,"options":[],"order":1},{"id":"fld-mr-ref","label":"Transaction / Reference No","type":"text","value":"","required":false,"options":[],"order":2}]},{"id":"sec-mr-amount","title":"Amount","type":"info-card","order":2,"visible":true,"removable":false,"fields":[{"id":"fld-mr-amount","label":"Amount Received (INR)","type":"money","value":"","required":true,"options":[],"order":0},{"id":"fld-mr-words","label":"Amount in Words","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-mr-towards","label":"Payment Towards","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-mr-balance","label":"Balance Remaining (INR)","type":"money","value":"","required":false,"options":[],"order":3}]},{"id":"sec-mr-note","title":"Notes","type":"text-block","order":3,"visible":true,"removable":true,"content":"Thank you for your payment. This receipt confirms the amount received towards your bridal makeup & mehendi booking. The balance, if any, is payable before the event day."}]'::jsonb,
  '{"presetId":"rose-pink","overrides":{"primary":"#C2185B","accent":"#F8BBD0","headingFont":"Playfair Display","bodyFont":"Poppins","borderStyle":"royal","headerStyle":"monogram"}}'::jsonb,
  'RCT',
  true,
  1
);

-- ── 5.5 Bridal Prep Checklist ────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222005005',
  '11111111-1111-1111-1111-111111111005',
  'Bridal Prep Checklist',
  'Pre-event preparation checklist for artists',
  'checkbox-outline',
  'checklist',
  5,
  '[{"id":"sec-mc-skin","title":"Skin Prep (2 Weeks Before)","type":"checklist","order":0,"visible":true,"removable":false,"items":[{"id":"chk-mc-s1","label":"Confirm client skin type and allergies","checked":false},{"id":"chk-mc-s2","label":"Pre-bridal facial session completed","checked":false},{"id":"chk-mc-s3","label":"Patch test for foundation and products done","checked":false},{"id":"chk-mc-s4","label":"Advise client to avoid new skincare products","checked":false},{"id":"chk-mc-s5","label":"Confirm bridal trial date and time","checked":false}]},{"id":"sec-mc-kit","title":"Makeup Kit Checklist","type":"checklist","order":1,"visible":true,"removable":false,"items":[{"id":"chk-mc-k1","label":"Foundation range (3-4 shades around client match)","checked":false},{"id":"chk-mc-k2","label":"Concealer, primer, setting spray","checked":false},{"id":"chk-mc-k3","label":"Eye shadow palette, eyeliner, kajal","checked":false},{"id":"chk-mc-k4","label":"False lashes (2 pairs + glue)","checked":false},{"id":"chk-mc-k5","label":"Lipstick shades (as discussed with bride)","checked":false},{"id":"chk-mc-k6","label":"Blush, contour, highlighter","checked":false},{"id":"chk-mc-k7","label":"Brush set (cleaned and sanitized)","checked":false},{"id":"chk-mc-k8","label":"Beauty blenders and sponges","checked":false}]},{"id":"sec-mc-hair","title":"Hair Styling Checklist","type":"checklist","order":2,"visible":true,"removable":true,"items":[{"id":"chk-mc-h1","label":"Curling iron and straightener","checked":false},{"id":"chk-mc-h2","label":"Hair pins, U-pins, bobby pins (gold/black)","checked":false},{"id":"chk-mc-h3","label":"Hair spray, serum, mousse","checked":false},{"id":"chk-mc-h4","label":"Hair extensions (if required)","checked":false},{"id":"chk-mc-h5","label":"Fresh flowers / gajra (coordinate with florist)","checked":false},{"id":"chk-mc-h6","label":"Hair accessories as per bride preference","checked":false}]},{"id":"sec-mc-mehendi","title":"Mehendi Prep Checklist","type":"checklist","order":3,"visible":true,"removable":true,"items":[{"id":"chk-mc-m1","label":"Fresh mehendi cones prepared (check consistency)","checked":false},{"id":"chk-mc-m2","label":"Stencils and design references ready","checked":false},{"id":"chk-mc-m3","label":"Lemon-sugar sealant mixture prepared","checked":false},{"id":"chk-mc-m4","label":"Cotton balls, tissue paper, toothpicks packed","checked":false},{"id":"chk-mc-m5","label":"Eucalyptus oil for mehendi darkening","checked":false},{"id":"chk-mc-m6","label":"Plastic wrap / cling film for setting","checked":false},{"id":"chk-mc-m7","label":"Confirm client has no henna allergy","checked":false}]}]'::jsonb,
  '{"presetId":"rose-pink","overrides":{"primary":"#C2185B","accent":"#F8BBD0","headingFont":"Playfair Display","bodyFont":"Poppins","borderStyle":"line","headerStyle":"minimal"}}'::jsonb,
  NULL,
  true,
  1
);

-- ── 5.6 Kit Challan ──────────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222005006',
  '11111111-1111-1111-1111-111111111005',
  'Kit Challan',
  'Delivery note for makeup kit & mehendi materials',
  'cube-outline',
  'challan',
  6,
  '[{"id":"sec-mk-delivery","title":"Delivery Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-mk-from","label":"Sent From (Studio)","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-mk-to","label":"Deliver To (Venue)","type":"text","value":"","required":true,"options":[],"order":1},{"id":"fld-mk-date","label":"Dispatch Date","type":"date","value":"","required":true,"options":[],"order":2},{"id":"fld-mk-event","label":"Event / Client Name","type":"text","value":"","required":true,"options":[],"order":3},{"id":"fld-mk-driver","label":"Carried By","type":"text","value":"","required":false,"options":[],"order":4}]},{"id":"sec-mk-makeup","title":"Makeup Products","type":"table","order":1,"visible":true,"removable":false,"columns":[{"id":"col-item","label":"Item","type":"text","width":35},{"id":"col-brand","label":"Brand","type":"text","width":20},{"id":"col-qty","label":"Qty","type":"number","width":10},{"id":"col-condition","label":"Condition","type":"text","width":20}],"rows":[{"id":"row-mk-1","values":{"col-item":"Foundation Set","col-brand":"MAC / Bobbi Brown","col-qty":"1","col-condition":"Good"}},{"id":"row-mk-2","values":{"col-item":"Airbrush Machine + Compressor","col-brand":"Temptu","col-qty":"1","col-condition":"Good"}},{"id":"row-mk-3","values":{"col-item":"Brush Kit (18 pcs)","col-brand":"Sigma","col-qty":"1","col-condition":"Sanitized"}},{"id":"row-mk-4","values":{"col-item":"Eye Shadow Palette","col-brand":"Huda Beauty","col-qty":"2","col-condition":"Good"}},{"id":"row-mk-5","values":{"col-item":"Hairstyling Tools Kit","col-brand":"Dyson / GHD","col-qty":"1","col-condition":"Good"}}]},{"id":"sec-mk-mehendi","title":"Mehendi Materials","type":"table","order":2,"visible":true,"removable":true,"columns":[{"id":"col-item","label":"Item","type":"text","width":40},{"id":"col-qty","label":"Qty","type":"number","width":15},{"id":"col-condition","label":"Condition","type":"text","width":25}],"rows":[{"id":"row-mm-1","values":{"col-item":"Fresh Mehendi Cones","col-qty":"20","col-condition":"Freshly prepared"}},{"id":"row-mm-2","values":{"col-item":"Design Reference Book","col-qty":"1","col-condition":"Good"}},{"id":"row-mm-3","values":{"col-item":"Lemon-Sugar Sealant Bottles","col-qty":"3","col-condition":"Sealed"}},{"id":"row-mm-4","values":{"col-item":"Stencil Kit","col-qty":"1","col-condition":"Good"}},{"id":"row-mm-5","values":{"col-item":"Eucalyptus Oil Bottles","col-qty":"2","col-condition":"Sealed"}}]},{"id":"sec-mk-notes","title":"Condition Notes","type":"text-block","order":3,"visible":true,"removable":true,"content":"All items dispatched in good condition. Any damage during transit must be reported immediately upon receipt. Items to be returned in the same condition after the event."},{"id":"sec-mk-received","title":"Received By","type":"info-card","order":4,"visible":true,"removable":false,"fields":[{"id":"fld-mk-recv-name","label":"Received By (Name)","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-mk-recv-date","label":"Date Received","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-mk-recv-notes","label":"Remarks","type":"textarea","value":"","required":false,"options":[],"order":2}]},{"id":"sec-mk-sig","title":"Signatures","type":"signature-row","order":5,"visible":true,"removable":false,"fields":[{"id":"fld-mk-sig-sender","label":"Sent By","type":"signature","value":"","order":0},{"id":"fld-mk-sig-receiver","label":"Received By","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"rose-pink","overrides":{"primary":"#C2185B","accent":"#F8BBD0","headingFont":"Playfair Display","bodyFont":"Poppins","borderStyle":"line","headerStyle":"minimal"}}'::jsonb,
  'CHL',
  true,
  1
);

-- ── 5.7 Feedback ─────────────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222005007',
  '11111111-1111-1111-1111-111111111005',
  'Client Feedback',
  'Post-event feedback form for makeup & mehendi services',
  'chatbubble-ellipses-outline',
  'feedback',
  7,
  '[{"id":"sec-mf-client","title":"Client Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-mf-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-mf-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-mf-event-type","label":"Event Type","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-mf-artist","label":"Artist Name","type":"text","value":"","required":false,"options":[],"order":3}]},{"id":"sec-mf-makeup","title":"Makeup Quality","type":"info-card","order":1,"visible":true,"removable":false,"fields":[{"id":"fld-mf-look","label":"Overall Look (1-10)","type":"number","value":"","required":true,"options":[],"order":0},{"id":"fld-mf-lasting","label":"Longevity / Staying Power (1-10)","type":"number","value":"","required":true,"options":[],"order":1},{"id":"fld-mf-skin","label":"Skin Comfort (1-10)","type":"number","value":"","required":true,"options":[],"order":2},{"id":"fld-mf-hairstyle","label":"Hairstyling Satisfaction (1-10)","type":"number","value":"","required":false,"options":[],"order":3},{"id":"fld-mf-mehendi","label":"Mehendi Design & Color (1-10)","type":"number","value":"","required":false,"options":[],"order":4}]},{"id":"sec-mf-prof","title":"Artist Professionalism","type":"info-card","order":2,"visible":true,"removable":false,"fields":[{"id":"fld-mf-punctuality","label":"Punctuality (1-10)","type":"number","value":"","required":true,"options":[],"order":0},{"id":"fld-mf-hygiene","label":"Hygiene & Cleanliness (1-10)","type":"number","value":"","required":true,"options":[],"order":1},{"id":"fld-mf-communication","label":"Communication (1-10)","type":"number","value":"","required":true,"options":[],"order":2},{"id":"fld-mf-attitude","label":"Friendliness & Patience (1-10)","type":"number","value":"","required":false,"options":[],"order":3}]},{"id":"sec-mf-comments","title":"Additional Comments","type":"text-block","order":3,"visible":true,"removable":true,"content":""}]'::jsonb,
  '{"presetId":"rose-pink","overrides":{"primary":"#C2185B","accent":"#F8BBD0","headingFont":"Playfair Display","bodyFont":"Poppins","borderStyle":"line","headerStyle":"minimal"}}'::jsonb,
  NULL,
  true,
  1
);


-- ═══════════════════════════════════════════════
-- PACK 6 — DJ & Entertainment
-- Theme: Electric-Blue (#1565C0 / #00E5FF / Plus Jakarta Sans)
-- ═══════════════════════════════════════════════

-- ── 6.1 Performance Quotation ────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222006001',
  '11111111-1111-1111-1111-111111111006',
  'Performance Quotation',
  'DJ & entertainment package quote',
  'musical-notes-outline',
  'quotation',
  1,
  '[{"id":"sec-dq-client","title":"Client Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-dq-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-dq-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-dq-venue","label":"Venue / Stage Area","type":"text","value":"","required":true,"options":[],"order":2},{"id":"fld-dq-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":3},{"id":"fld-dq-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":4},{"id":"fld-dq-event-type","label":"Event Type","type":"text","value":"","required":false,"options":[],"order":5}]},{"id":"sec-dq-packages","title":"DJ Packages","type":"table","order":1,"visible":true,"removable":false,"columns":[{"id":"col-pkg","label":"Package","type":"text","width":25},{"id":"col-desc","label":"Includes","type":"text","width":40},{"id":"col-hours","label":"Hours","type":"number","width":10},{"id":"col-rate","label":"Rate (INR)","type":"money","width":20}],"rows":[{"id":"row-dq-1","values":{"col-pkg":"Basic DJ","col-desc":"1 DJ, 2 speakers, basic lighting, mic","col-hours":"4","col-rate":"25000"}},{"id":"row-dq-2","values":{"col-pkg":"Premium DJ","col-desc":"1 DJ, 4 speakers, subwoofer, LED par lights, wireless mic, fog machine","col-hours":"6","col-rate":"55000"}},{"id":"row-dq-3","values":{"col-pkg":"Ultimate DJ + Live","col-desc":"1 DJ, full JBL line array, intelligent lighting, LED wall, dhol players, emcee","col-hours":"8","col-rate":"125000"}}]},{"id":"sec-dq-addons","title":"Add-On Services","type":"table","order":2,"visible":true,"removable":true,"columns":[{"id":"col-addon","label":"Add-On","type":"text","width":40},{"id":"col-qty","label":"Qty","type":"number","width":15},{"id":"col-rate","label":"Rate (INR)","type":"money","width":20}],"rows":[{"id":"row-da-1","values":{"col-addon":"Dhol Players (pair)","col-qty":"1","col-rate":"8000"}},{"id":"row-da-2","values":{"col-addon":"LED Dance Floor (12x12 ft)","col-qty":"1","col-rate":"20000"}},{"id":"row-da-3","values":{"col-addon":"CO2 Cryo Jets (pair)","col-qty":"1","col-rate":"12000"}},{"id":"row-da-4","values":{"col-addon":"Cold Pyro Shots (set of 8)","col-qty":"1","col-rate":"6000"}},{"id":"row-da-5","values":{"col-addon":"Fog / Haze Machine","col-qty":"1","col-rate":"3000"}},{"id":"row-da-6","values":{"col-addon":"Extra Hour (beyond package)","col-qty":"1","col-rate":"5000"}}]},{"id":"sec-dq-totals","title":"Totals","type":"info-card","order":3,"visible":true,"removable":false,"fields":[{"id":"fld-dq-subtotal","label":"Subtotal","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-dq-gst","label":"GST (18%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-dq-total","label":"Grand Total","type":"money","value":"","required":true,"options":[],"order":2}]},{"id":"sec-dq-terms","title":"Terms & Conditions","type":"terms-list","order":4,"visible":true,"removable":true,"terms":[{"title":"Advance Payment","body":"50% advance is required to confirm the booking. Balance is due 2 days before the event."},{"title":"Power Supply","body":"Client must ensure adequate power supply at the venue (minimum 5 KVA for Basic, 15 KVA for Premium/Ultimate). Generator cost is not included."},{"title":"Setup Time","body":"The crew will arrive 3-4 hours before the event for setup and sound check. Access to the venue must be provided accordingly."},{"title":"Content Restrictions","body":"The DJ reserves the right to decline requests for explicit or objectionable content. Playlist preferences should be shared at least 3 days in advance."},{"title":"Cancellation","body":"Cancellations within 7 days of the event forfeit the advance. Rescheduling is allowed once subject to availability."},{"title":"Liability","body":"The service provider is not liable for power failures, venue restrictions, or force majeure events beyond reasonable control."}]},{"id":"sec-dq-sig","title":"Signatures","type":"signature-row","order":5,"visible":true,"removable":false,"fields":[{"id":"fld-dq-sig-dj","label":"DJ / Entertainment Provider","type":"signature","value":"","order":0},{"id":"fld-dq-sig-client","label":"Client","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"electric-blue","overrides":{"primary":"#1565C0","accent":"#00E5FF","headingFont":"Plus Jakarta Sans","bodyFont":"Inter","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  'QT',
  true,
  1
);

-- ── 6.2 Entertainment Agreement ──────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222006002',
  '11111111-1111-1111-1111-111111111006',
  'Entertainment Agreement',
  'Performance agreement for DJ & entertainment services',
  'document-text-outline',
  'agreement',
  2,
  '[{"id":"sec-da-client","title":"Client Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-da-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-da-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":1},{"id":"fld-da-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":2},{"id":"fld-da-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":3}]},{"id":"sec-da-event","title":"Event & Venue Details","type":"info-card","order":1,"visible":true,"removable":false,"fields":[{"id":"fld-da-event-type","label":"Event Type","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-da-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-da-venue","label":"Venue Name","type":"text","value":"","required":true,"options":[],"order":2},{"id":"fld-da-venue-addr","label":"Venue Address","type":"textarea","value":"","required":true,"options":[],"order":3},{"id":"fld-da-start","label":"Performance Start Time","type":"text","value":"","required":true,"options":[],"order":4},{"id":"fld-da-end","label":"Performance End Time","type":"text","value":"","required":true,"options":[],"order":5},{"id":"fld-da-guests","label":"Expected Guest Count","type":"number","value":"","required":false,"options":[],"order":6}]},{"id":"sec-da-schedule","title":"Performance Schedule","type":"table","order":2,"visible":true,"removable":false,"columns":[{"id":"col-time","label":"Time Slot","type":"text","width":20},{"id":"col-segment","label":"Segment","type":"text","width":30},{"id":"col-details","label":"Details","type":"text","width":35}],"rows":[{"id":"row-ds-1","values":{"col-time":"7:00 PM - 8:00 PM","col-segment":"Guest Welcome / Cocktail","col-details":"Ambient lounge music, low lighting"}},{"id":"row-ds-2","values":{"col-time":"8:00 PM - 9:30 PM","col-segment":"Dinner / Background","col-details":"Bollywood retro, soft volume"}},{"id":"row-ds-3","values":{"col-time":"9:30 PM - 11:00 PM","col-segment":"Main Party / Dance Floor","col-details":"High energy Bollywood, Punjabi, EDM mix"}},{"id":"row-ds-4","values":{"col-time":"11:00 PM - 11:30 PM","col-segment":"Couple Special / Wind Down","col-details":"Romantic medley, slow dance, farewell"}}]},{"id":"sec-da-equipment","title":"Equipment List","type":"table","order":3,"visible":true,"removable":true,"columns":[{"id":"col-item","label":"Equipment","type":"text","width":35},{"id":"col-spec","label":"Specification","type":"text","width":30},{"id":"col-qty","label":"Qty","type":"number","width":10},{"id":"col-status","label":"Provided By","type":"text","width":15}],"rows":[{"id":"row-de-1","values":{"col-item":"Line Array Speakers","col-spec":"JBL VTX / QSC","col-qty":"4","col-status":"DJ Provider"}},{"id":"row-de-2","values":{"col-item":"Subwoofers","col-spec":"18-inch dual","col-qty":"2","col-status":"DJ Provider"}},{"id":"row-de-3","values":{"col-item":"DJ Controller","col-spec":"Pioneer DDJ-FLX10","col-qty":"1","col-status":"DJ Provider"}},{"id":"row-de-4","values":{"col-item":"LED Par Lights","col-spec":"RGBW 54x3W","col-qty":"12","col-status":"DJ Provider"}},{"id":"row-de-5","values":{"col-item":"Moving Head Lights","col-spec":"Beam 230W","col-qty":"4","col-status":"DJ Provider"}},{"id":"row-de-6","values":{"col-item":"Wireless Microphones","col-spec":"Shure / Sennheiser","col-qty":"2","col-status":"DJ Provider"}}]},{"id":"sec-da-payment","title":"Payment Terms","type":"table","order":4,"visible":true,"removable":false,"columns":[{"id":"col-milestone","label":"Milestone","type":"text","width":40},{"id":"col-pct","label":"%","type":"number","width":10},{"id":"col-amount","label":"Amount (INR)","type":"money","width":25},{"id":"col-due","label":"Due","type":"text","width":20}],"rows":[{"id":"row-dp-1","values":{"col-milestone":"Booking Confirmation","col-pct":"50","col-amount":"","col-due":"At booking"}},{"id":"row-dp-2","values":{"col-milestone":"Balance Payment","col-pct":"50","col-amount":"","col-due":"2 days before event"}}]},{"id":"sec-da-terms","title":"Terms & Conditions","type":"terms-list","order":5,"visible":true,"removable":true,"terms":[{"title":"Scope of Performance","body":"The DJ/entertainment team will perform as per the agreed schedule and equipment list. Any additional requirements on the event day will be charged separately."},{"title":"Power & Venue Access","body":"Client must provide minimum 15 KVA three-phase power supply. Venue access must be granted 4 hours prior to the event for setup and sound check."},{"title":"Sound Restrictions","body":"If the venue has noise level restrictions or curfew timings, the client must inform in advance. The DJ will comply with local regulations."},{"title":"Damage & Safety","body":"Client is responsible for the safety of equipment during the event. Any damage caused by guests or venue staff will be charged at replacement cost."},{"title":"Cancellation","body":"Cancellations within 10 days of the event forfeit the advance. Postponement allowed once, subject to date availability."}]},{"id":"sec-da-sig","title":"Signatures","type":"signature-row","order":6,"visible":true,"removable":false,"fields":[{"id":"fld-da-sig-provider","label":"DJ / Entertainment Provider","type":"signature","value":"","order":0},{"id":"fld-da-sig-client","label":"Client","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"electric-blue","overrides":{"primary":"#1565C0","accent":"#00E5FF","headingFont":"Plus Jakarta Sans","bodyFont":"Inter","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  'AGR',
  true,
  1
);

-- ── 6.3 Invoice ──────────────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222006003',
  '11111111-1111-1111-1111-111111111006',
  'Invoice',
  'Service invoice for DJ & entertainment performance',
  'receipt-outline',
  'invoice',
  3,
  '[{"id":"sec-di-client","title":"Bill To","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-di-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-di-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":1},{"id":"fld-di-email","label":"Email","type":"email","value":"","required":false,"options":[],"order":2},{"id":"fld-di-address","label":"Address","type":"textarea","value":"","required":false,"options":[],"order":3},{"id":"fld-di-gstin","label":"GSTIN (if applicable)","type":"text","value":"","required":false,"options":[],"order":4}]},{"id":"sec-di-services","title":"Performance Services","type":"table","order":1,"visible":true,"removable":false,"columns":[{"id":"col-desc","label":"Service Description","type":"text","width":40},{"id":"col-hours","label":"Hours","type":"number","width":10},{"id":"col-rate","label":"Rate (INR)","type":"money","width":20},{"id":"col-total","label":"Total (INR)","type":"money","width":20}],"rows":[{"id":"row-di-1","values":{"col-desc":"Premium DJ Package (4 speakers, lights, fog)","col-hours":"6","col-rate":"55000","col-total":"55000"}},{"id":"row-di-2","values":{"col-desc":"Dhol Players (pair)","col-hours":"2","col-rate":"8000","col-total":"8000"}},{"id":"row-di-3","values":{"col-desc":"Cold Pyro Shots (set of 8)","col-hours":"-","col-rate":"6000","col-total":"6000"}},{"id":"row-di-4","values":{"col-desc":"Extra Hour Extension","col-hours":"1","col-rate":"5000","col-total":"5000"}}]},{"id":"sec-di-equipment","title":"Equipment Rental","type":"table","order":2,"visible":true,"removable":true,"columns":[{"id":"col-item","label":"Equipment","type":"text","width":40},{"id":"col-qty","label":"Qty","type":"number","width":15},{"id":"col-charge","label":"Charge (INR)","type":"money","width":25}],"rows":[{"id":"row-de-1","values":{"col-item":"LED Dance Floor (12x12 ft)","col-qty":"1","col-charge":"20000"}},{"id":"row-de-2","values":{"col-item":"CO2 Cryo Jets","col-qty":"2","col-charge":"12000"}},{"id":"row-de-3","values":{"col-item":"Moving Head Lights (additional)","col-qty":"4","col-charge":"8000"}}]},{"id":"sec-di-totals","title":"Totals","type":"info-card","order":3,"visible":true,"removable":false,"fields":[{"id":"fld-di-subtotal","label":"Subtotal","type":"money","value":"","required":false,"options":[],"order":0},{"id":"fld-di-gst","label":"GST (18%)","type":"money","value":"","required":false,"options":[],"order":1},{"id":"fld-di-discount","label":"Discount","type":"money","value":"","required":false,"options":[],"order":2},{"id":"fld-di-total","label":"Grand Total","type":"money","value":"","required":true,"options":[],"order":3},{"id":"fld-di-advance","label":"Advance Paid","type":"money","value":"","required":false,"options":[],"order":4},{"id":"fld-di-balance","label":"Balance Due","type":"money","value":"","required":true,"options":[],"order":5}]},{"id":"sec-di-sig","title":"Signatures","type":"signature-row","order":4,"visible":true,"removable":false,"fields":[{"id":"fld-di-sig-provider","label":"DJ / Entertainment Provider","type":"signature","value":"","order":0},{"id":"fld-di-sig-client","label":"Client","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"electric-blue","overrides":{"primary":"#1565C0","accent":"#00E5FF","headingFont":"Plus Jakarta Sans","bodyFont":"Inter","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  'INV',
  true,
  1
);

-- ── 6.4 Receipt ──────────────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222006004',
  '11111111-1111-1111-1111-111111111006',
  'Payment Receipt',
  'Acknowledge advance or final payment',
  'wallet-outline',
  'receipt',
  4,
  '[{"id":"sec-dr-client","title":"Received From","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-dr-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-dr-phone","label":"Phone","type":"phone","value":"","required":true,"options":[],"order":1},{"id":"fld-dr-event-date","label":"Event Date","type":"date","value":"","required":false,"options":[],"order":2}]},{"id":"sec-dr-payment","title":"Payment Details","type":"info-card","order":1,"visible":true,"removable":false,"fields":[{"id":"fld-dr-date","label":"Payment Date","type":"date","value":"","required":true,"options":[],"order":0},{"id":"fld-dr-method","label":"Payment Method","type":"text","value":"","required":true,"options":[],"order":1},{"id":"fld-dr-ref","label":"Transaction / Reference No","type":"text","value":"","required":false,"options":[],"order":2}]},{"id":"sec-dr-amount","title":"Amount","type":"info-card","order":2,"visible":true,"removable":false,"fields":[{"id":"fld-dr-amount","label":"Amount Received (INR)","type":"money","value":"","required":true,"options":[],"order":0},{"id":"fld-dr-words","label":"Amount in Words","type":"text","value":"","required":false,"options":[],"order":1},{"id":"fld-dr-towards","label":"Payment Towards","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-dr-balance","label":"Balance Remaining (INR)","type":"money","value":"","required":false,"options":[],"order":3}]},{"id":"sec-dr-note","title":"Notes","type":"text-block","order":3,"visible":true,"removable":true,"content":"Thank you for your payment. This receipt confirms the amount received towards your DJ & entertainment booking. The balance, if any, is payable 2 days before the event."}]'::jsonb,
  '{"presetId":"electric-blue","overrides":{"primary":"#1565C0","accent":"#00E5FF","headingFont":"Plus Jakarta Sans","bodyFont":"Inter","borderStyle":"line","headerStyle":"logo"}}'::jsonb,
  'RCT',
  true,
  1
);

-- ── 6.5 Equipment Checklist ──────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222006005',
  '11111111-1111-1111-1111-111111111006',
  'Equipment Checklist',
  'Pre-event equipment & setup verification',
  'checkbox-outline',
  'checklist',
  5,
  '[{"id":"sec-dc-sound","title":"Sound System","type":"checklist","order":0,"visible":true,"removable":false,"items":[{"id":"chk-dc-s1","label":"Main speakers (left + right) tested","checked":false},{"id":"chk-dc-s2","label":"Subwoofers connected and grounded","checked":false},{"id":"chk-dc-s3","label":"Monitor speakers for DJ booth","checked":false},{"id":"chk-dc-s4","label":"Wireless microphones (batteries checked)","checked":false},{"id":"chk-dc-s5","label":"Audio mixer levels balanced","checked":false},{"id":"chk-dc-s6","label":"All cables and connectors (XLR, TRS, RCA) verified","checked":false},{"id":"chk-dc-s7","label":"Backup cables and adapters packed","checked":false},{"id":"chk-dc-s8","label":"Sound check completed with venue","checked":false}]},{"id":"sec-dc-lights","title":"Lighting","type":"checklist","order":1,"visible":true,"removable":false,"items":[{"id":"chk-dc-l1","label":"LED par lights (all colors working)","checked":false},{"id":"chk-dc-l2","label":"Moving head lights (pan/tilt tested)","checked":false},{"id":"chk-dc-l3","label":"Laser lights (safety compliance verified)","checked":false},{"id":"chk-dc-l4","label":"Fog / haze machine (fluid level checked)","checked":false},{"id":"chk-dc-l5","label":"CO2 cryo jets (cylinders full)","checked":false},{"id":"chk-dc-l6","label":"Cold pyro shots (count verified)","checked":false},{"id":"chk-dc-l7","label":"LED dance floor panels (all tiles working)","checked":false},{"id":"chk-dc-l8","label":"DMX controller and cables connected","checked":false}]},{"id":"sec-dc-booth","title":"DJ Booth","type":"checklist","order":2,"visible":true,"removable":false,"items":[{"id":"chk-dc-b1","label":"DJ controller powered on and tested","checked":false},{"id":"chk-dc-b2","label":"Laptop / media player charged and loaded","checked":false},{"id":"chk-dc-b3","label":"Playlist prepared and organized by segment","checked":false},{"id":"chk-dc-b4","label":"Headphones (primary + backup)","checked":false},{"id":"chk-dc-b5","label":"DJ booth facade / truss assembled","checked":false},{"id":"chk-dc-b6","label":"Power strips and extension cables at booth","checked":false}]},{"id":"sec-dc-safety","title":"Safety","type":"checklist","order":3,"visible":true,"removable":true,"items":[{"id":"chk-dc-x1","label":"All cables taped down / cable ramps placed","checked":false},{"id":"chk-dc-x2","label":"Fire extinguisher accessible near pyro area","checked":false},{"id":"chk-dc-x3","label":"Generator backup confirmed (if outdoor)","checked":false},{"id":"chk-dc-x4","label":"Emergency power-off procedure briefed to crew","checked":false},{"id":"chk-dc-x5","label":"Venue noise curfew time confirmed","checked":false},{"id":"chk-dc-x6","label":"Rain covers / tarps ready (for outdoor events)","checked":false}]}]'::jsonb,
  '{"presetId":"electric-blue","overrides":{"primary":"#1565C0","accent":"#00E5FF","headingFont":"Plus Jakarta Sans","bodyFont":"Inter","borderStyle":"line","headerStyle":"minimal"}}'::jsonb,
  NULL,
  true,
  1
);

-- ── 6.6 Equipment Challan ────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222006006',
  '11111111-1111-1111-1111-111111111006',
  'Equipment Challan',
  'Delivery note for DJ equipment dispatch',
  'cube-outline',
  'challan',
  6,
  '[{"id":"sec-dk-delivery","title":"Delivery Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-dk-from","label":"Dispatched From (Warehouse)","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-dk-to","label":"Deliver To (Venue)","type":"text","value":"","required":true,"options":[],"order":1},{"id":"fld-dk-date","label":"Dispatch Date","type":"date","value":"","required":true,"options":[],"order":2},{"id":"fld-dk-event","label":"Event / Client Name","type":"text","value":"","required":true,"options":[],"order":3},{"id":"fld-dk-vehicle","label":"Vehicle No","type":"text","value":"","required":false,"options":[],"order":4},{"id":"fld-dk-driver","label":"Driver / Crew Lead","type":"text","value":"","required":false,"options":[],"order":5}]},{"id":"sec-dk-equipment","title":"Equipment Dispatched","type":"table","order":1,"visible":true,"removable":false,"columns":[{"id":"col-item","label":"Equipment","type":"text","width":30},{"id":"col-spec","label":"Make / Model","type":"text","width":25},{"id":"col-qty","label":"Qty","type":"number","width":10},{"id":"col-serial","label":"Serial / Tag","type":"text","width":15},{"id":"col-condition","label":"Condition","type":"text","width":15}],"rows":[{"id":"row-dk-1","values":{"col-item":"Line Array Speakers","col-spec":"JBL VTX A8","col-qty":"4","col-serial":"","col-condition":"Good"}},{"id":"row-dk-2","values":{"col-item":"Subwoofers","col-spec":"JBL VTX S28","col-qty":"2","col-serial":"","col-condition":"Good"}},{"id":"row-dk-3","values":{"col-item":"DJ Controller","col-spec":"Pioneer DDJ-FLX10","col-qty":"1","col-serial":"","col-condition":"Good"}},{"id":"row-dk-4","values":{"col-item":"Audio Mixer","col-spec":"Allen & Heath SQ-5","col-qty":"1","col-serial":"","col-condition":"Good"}},{"id":"row-dk-5","values":{"col-item":"LED Par Lights","col-spec":"RGBW 54x3W","col-qty":"12","col-serial":"","col-condition":"Good"}},{"id":"row-dk-6","values":{"col-item":"Moving Head Lights","col-spec":"Beam 230W","col-qty":"4","col-serial":"","col-condition":"Good"}},{"id":"row-dk-7","values":{"col-item":"Wireless Microphones","col-spec":"Shure BLX288","col-qty":"2","col-serial":"","col-condition":"Good"}},{"id":"row-dk-8","values":{"col-item":"Fog Machine","col-spec":"1500W","col-qty":"1","col-serial":"","col-condition":"Good"}},{"id":"row-dk-9","values":{"col-item":"XLR Cables (15m)","col-spec":"Neutrik","col-qty":"10","col-serial":"-","col-condition":"Good"}},{"id":"row-dk-10","values":{"col-item":"Power Distribution Board","col-spec":"32A 3-phase","col-qty":"1","col-serial":"","col-condition":"Good"}}]},{"id":"sec-dk-notes","title":"Condition Notes","type":"text-block","order":2,"visible":true,"removable":true,"content":"All equipment dispatched in working condition, tested before loading. Any damage during transit or at venue must be reported immediately. Client is responsible for equipment safety during the event. All items to be returned within 24 hours of event completion."},{"id":"sec-dk-received","title":"Received By","type":"info-card","order":3,"visible":true,"removable":false,"fields":[{"id":"fld-dk-recv-name","label":"Received By (Name)","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-dk-recv-date","label":"Date & Time Received","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-dk-recv-notes","label":"Remarks","type":"textarea","value":"","required":false,"options":[],"order":2}]},{"id":"sec-dk-sig","title":"Signatures","type":"signature-row","order":4,"visible":true,"removable":false,"fields":[{"id":"fld-dk-sig-sender","label":"Dispatched By","type":"signature","value":"","order":0},{"id":"fld-dk-sig-receiver","label":"Received By","type":"signature","value":"","order":1}]}]'::jsonb,
  '{"presetId":"electric-blue","overrides":{"primary":"#1565C0","accent":"#00E5FF","headingFont":"Plus Jakarta Sans","bodyFont":"Inter","borderStyle":"line","headerStyle":"minimal"}}'::jsonb,
  'CHL',
  true,
  1
);

-- ── 6.7 Feedback ─────────────────────────────
INSERT INTO public.template_definitions
  (id, pack_id, name, subtitle, icon, doc_type, sort_order, sections_json, theme_json, numbering_key, is_active, version)
VALUES (
  '22222222-2222-2222-2222-222222006007',
  '11111111-1111-1111-1111-111111111006',
  'Client Feedback',
  'Post-event feedback form for DJ & entertainment',
  'chatbubble-ellipses-outline',
  'feedback',
  7,
  '[{"id":"sec-df-client","title":"Client Information","type":"info-card","order":0,"visible":true,"removable":false,"fields":[{"id":"fld-df-name","label":"Client Name","type":"text","value":"","required":true,"options":[],"order":0},{"id":"fld-df-event-date","label":"Event Date","type":"date","value":"","required":true,"options":[],"order":1},{"id":"fld-df-venue","label":"Venue","type":"text","value":"","required":false,"options":[],"order":2},{"id":"fld-df-package","label":"Package Used","type":"text","value":"","required":false,"options":[],"order":3}]},{"id":"sec-df-performance","title":"Performance Quality","type":"info-card","order":1,"visible":true,"removable":false,"fields":[{"id":"fld-df-music","label":"Music Selection & Mix Quality (1-10)","type":"number","value":"","required":true,"options":[],"order":0},{"id":"fld-df-energy","label":"Energy & Crowd Engagement (1-10)","type":"number","value":"","required":true,"options":[],"order":1},{"id":"fld-df-requests","label":"Song Request Handling (1-10)","type":"number","value":"","required":false,"options":[],"order":2},{"id":"fld-df-emcee","label":"Emcee / Hosting Quality (1-10)","type":"number","value":"","required":false,"options":[],"order":3},{"id":"fld-df-timing","label":"Timing & Flow of Sets (1-10)","type":"number","value":"","required":true,"options":[],"order":4}]},{"id":"sec-df-tech","title":"Sound & Lighting Quality","type":"info-card","order":2,"visible":true,"removable":false,"fields":[{"id":"fld-df-sound","label":"Sound Quality & Volume (1-10)","type":"number","value":"","required":true,"options":[],"order":0},{"id":"fld-df-lighting","label":"Lighting Effects (1-10)","type":"number","value":"","required":true,"options":[],"order":1},{"id":"fld-df-effects","label":"Special Effects (fog, pyro, etc.) (1-10)","type":"number","value":"","required":false,"options":[],"order":2},{"id":"fld-df-setup","label":"Setup & Teardown Professionalism (1-10)","type":"number","value":"","required":true,"options":[],"order":3},{"id":"fld-df-punctuality","label":"Punctuality (1-10)","type":"number","value":"","required":true,"options":[],"order":4}]},{"id":"sec-df-comments","title":"Additional Comments","type":"text-block","order":3,"visible":true,"removable":true,"content":""}]'::jsonb,
  '{"presetId":"electric-blue","overrides":{"primary":"#1565C0","accent":"#00E5FF","headingFont":"Plus Jakarta Sans","bodyFont":"Inter","borderStyle":"line","headerStyle":"minimal"}}'::jsonb,
  NULL,
  true,
  1
);


-- ═══════════════════════════════════════════════
-- PART 3: Sample Tenant + Test Data
-- ═══════════════════════════════════════════════

-- =============================================
-- SEED: Sample Tenant (for development/testing)
-- =============================================
-- Creates a complete test environment:
--   1 tenant (Sharma Photography)
--   1 user (Ravi Sharma) — assumes auth.users row exists from Supabase Auth
--   1 tenant_member (owner)
--   5 clients
--   3 folders
--   7 number sequences
--   2 term sets
--   7 templates (forked from Photography pack)
--   5 sample documents
--
-- IMPORTANT: This seed expects:
--   1. Schema already created (99-full-schema.sql)
--   2. Industry packs already seeded (01-industry-packs.sql)
--   3. Template definitions already seeded (02*.sql)
--   4. A Supabase Auth user exists — OR run with service_role key
--
-- For local dev/testing you can skip the auth.users dependency
-- by temporarily disabling the FK on users.id or using service_role.

-- ── Fixed UUIDs ─────────────────────────
-- Tenant
-- tenant:  aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001
-- User (matches auth.users.id from Supabase Auth):
-- user:    bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001


-- ══════════════════════════════════════════
-- 1. TENANT
-- ══════════════════════════════════════════
INSERT INTO public.tenants (
  id, name, industry_pack_id,
  owner_name, email, phone, city, address,
  gst_no, pan_no,
  logo_url, brand_color,
  plan, trial_ends_at
)
VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Sharma Photography',
  '11111111-1111-1111-1111-111111111001',  -- Photography pack
  'Ravi Sharma',
  'ravi@sharmastudios.in',
  '+91 98200 11223',
  'Mumbai',
  '204, Orchid Tower, Andheri West, Mumbai 400058',
  '27AADCS1234F1ZH',
  'AADCS1234F',
  NULL,  -- no logo yet
  '#8B1A2B',
  'trial',
  now() + INTERVAL '14 days'
);


-- ══════════════════════════════════════════
-- 2. USER (auth + public profile)
-- ══════════════════════════════════════════
-- Insert into auth.users first (satisfies FK constraint).
-- The on_auth_user_created trigger auto-creates the
-- public.users row. Then we UPDATE it with full details.

INSERT INTO auth.users (
  id, instance_id,
  aud, role,
  email, encrypted_password,
  email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at
)
VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  'ravi@sharmastudios.in',
  crypt('SeedPassword123!', gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Ravi Sharma"}',
  now(), now()
);

-- Trigger auto-created public.users row; now set tenant + details
UPDATE public.users
SET
  tenant_id  = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  full_name  = 'Ravi Sharma',
  phone      = '+91 98200 11223'
WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001';


-- ══════════════════════════════════════════
-- 3. TENANT MEMBER
-- ══════════════════════════════════════════
INSERT INTO public.tenant_members (
  id, tenant_id, user_id, role, joined_at
)
VALUES (
  'cccccccc-cccc-cccc-cccc-ccccccccc001',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001',
  'owner',
  now()
);


-- ══════════════════════════════════════════
-- 4. CLIENTS (5 sample Indian wedding clients)
-- ══════════════════════════════════════════
INSERT INTO public.clients (id, tenant_id, name, phone, email, city, notes, total_documents, total_amount, last_document_at)
VALUES
(
  'dddddddd-dddd-dddd-dddd-ddddddddd001',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Verma Family',
  '+91 98765 43210',
  'priya.verma@gmail.com',
  'Mumbai',
  'Daughter''s wedding in December. Premium package confirmed.',
  3, 285000,
  now() - INTERVAL '2 days'
),
(
  'dddddddd-dddd-dddd-dddd-ddddddddd002',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Kapoor & Sons',
  '+91 87654 32109',
  'rahul.kapoor@yahoo.com',
  'Pune',
  'Son''s engagement + wedding. Two events, combined package.',
  2, 175000,
  now() - INTERVAL '5 days'
),
(
  'dddddddd-dddd-dddd-dddd-ddddddddd003',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Mehra Wedding',
  '+91 76543 21098',
  'anita.mehra@hotmail.com',
  'Delhi',
  'Destination wedding in Udaipur. Travel charges extra.',
  1, 450000,
  now() - INTERVAL '10 days'
),
(
  'dddddddd-dddd-dddd-dddd-ddddddddd004',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Gupta Celebration',
  '+91 65432 10987',
  NULL,
  'Mumbai',
  'Small ceremony, budget-friendly package.',
  1, 45000,
  now() - INTERVAL '15 days'
),
(
  'dddddddd-dddd-dddd-dddd-ddddddddd005',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Patel Family',
  '+91 54321 09876',
  'amit.patel@gmail.com',
  'Ahmedabad',
  'Inquiry stage. Interested in pre-wedding shoot.',
  0, 0,
  NULL
);


-- ══════════════════════════════════════════
-- 5. FOLDERS
-- ══════════════════════════════════════════
INSERT INTO public.folders (id, tenant_id, parent_id, name, color, icon)
VALUES
(
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee001',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  NULL,
  'Verma Wedding – Dec 2026',
  '#8B1A2B',
  'heart'
),
(
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee002',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  NULL,
  'Kapoor Engagement + Wedding',
  '#1565C0',
  'diamond'
),
(
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee003',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  NULL,
  'Mehra – Udaipur Destination',
  '#6C3483',
  'airplane'
);


-- ══════════════════════════════════════════
-- 6. NUMBER SEQUENCES
-- ══════════════════════════════════════════
INSERT INTO public.number_sequences (id, tenant_id, doc_type, prefix, include_year, next_number, padding)
VALUES
('ffffffff-ffff-ffff-ffff-fffffffffff1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'quotation',  'QT',  true, 6, 3),
('ffffffff-ffff-ffff-ffff-fffffffffff2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'agreement',  'AGR', true, 4, 3),
('ffffffff-ffff-ffff-ffff-fffffffffff3', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'invoice',    'INV', true, 8, 3),
('ffffffff-ffff-ffff-ffff-fffffffffff4', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'receipt',    'RCT', true, 5, 3),
('ffffffff-ffff-ffff-ffff-fffffffffff5', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'checklist',  'SL',  true, 3, 3),
('ffffffff-ffff-ffff-ffff-fffffffffff6', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'challan',    'CHL', true, 2, 3),
('ffffffff-ffff-ffff-ffff-fffffffffff7', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'feedback',   'FB',  true, 2, 3);


-- ══════════════════════════════════════════
-- 7. TERM SETS (reusable T&C banks)
-- ══════════════════════════════════════════
INSERT INTO public.term_sets (id, tenant_id, name, terms_json)
VALUES
(
  '99999999-9999-9999-9999-999999999001',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Standard Photography T&C',
  '[
    {"title": "Advance Payment", "body": "50% advance is required at the time of booking to confirm the date. The remaining 50% is due on or before the day of the event."},
    {"title": "Cancellation Policy", "body": "Cancellation more than 30 days before the event: 75% refund. 15-30 days: 50% refund. Less than 15 days: no refund. Date changes are subject to availability."},
    {"title": "Delivery Timeline", "body": "All edited photographs will be delivered within 30 working days of the event. Albums (if included) will be delivered within 45 working days."},
    {"title": "Copyright & Usage", "body": "The photographer retains copyright of all images. The client receives a personal usage license. Images may be used by the photographer for portfolio and social media with prior consent."},
    {"title": "Weather & Force Majeure", "body": "Outdoor shoots are subject to weather conditions. In case of severe weather, the shoot will be rescheduled at no extra cost. Neither party is liable for cancellations due to natural disasters, government restrictions, or other force majeure events."},
    {"title": "Additional Hours", "body": "Coverage beyond the agreed hours will be charged at ₹5,000 per additional hour, subject to photographer availability."},
    {"title": "Travel & Accommodation", "body": "For events outside city limits, travel, accommodation, and meal expenses will be borne by the client. A travel advance will be collected separately."}
  ]'
),
(
  '99999999-9999-9999-9999-999999999002',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Cancellation & Refund Policy',
  '[
    {"title": "Booking Confirmation", "body": "A booking is confirmed only upon receipt of the advance payment and a signed agreement. Verbal commitments do not constitute a confirmed booking."},
    {"title": "Client Cancellation", "body": "If the client cancels: More than 30 days before event — 75% refund of advance. 15 to 30 days — 50% refund. Less than 15 days — no refund."},
    {"title": "Photographer Cancellation", "body": "If we are unable to fulfill the booking due to unforeseen circumstances, we will provide a full refund or arrange an equally qualified replacement photographer at no additional cost."},
    {"title": "Date Change", "body": "One date change is permitted free of charge if requested more than 30 days in advance, subject to photographer availability. Subsequent changes may incur a ₹5,000 rescheduling fee."},
    {"title": "Refund Processing", "body": "All refunds will be processed within 7-10 business days via the original payment method (bank transfer or UPI)."}
  ]'
);


-- ══════════════════════════════════════════
-- 8. FORK PACK TEMPLATES INTO TENANT
-- ══════════════════════════════════════════
-- This calls the fork function to copy Photography
-- pack templates into the tenant's templates table.
SELECT fork_pack_templates(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',  -- tenant_id
  '11111111-1111-1111-1111-111111111001'   -- Photography pack
);


-- ══════════════════════════════════════════
-- 9. SAMPLE DOCUMENTS (5 docs for testing)
-- ══════════════════════════════════════════
-- These use the forked templates' sections_json as a base
-- with client-specific values filled in.

-- Doc 1: Verma Wedding Quotation (final)
INSERT INTO public.documents (
  id, tenant_id, folder_id, template_name,
  doc_type, doc_number, client_name, client_id, status,
  sections_json, theme_json,
  total_amount, currency, created_by
)
VALUES (
  '77777777-7777-7777-7777-777777777001',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee001',
  'Quotation',
  'quotation',
  'QT-2026-001',
  'Verma Family',
  'dddddddd-dddd-dddd-dddd-ddddddddd001',
  'final',
  '[{"id":"sec-client","title":"Client Information","type":"info-card","fields":[{"id":"f1","label":"Client Name","type":"text","value":"Verma Family","required":true},{"id":"f2","label":"Wedding Date","type":"date","value":"2026-12-15","required":true},{"id":"f3","label":"Venue","type":"text","value":"Grand Hyatt, Santacruz, Mumbai","required":false},{"id":"f4","label":"Phone","type":"phone","value":"+91 98765 43210","required":true},{"id":"f5","label":"Email","type":"email","value":"priya.verma@gmail.com","required":false}]},{"id":"sec-packages","title":"Photography Packages","type":"table","columns":[{"id":"c1","label":"Service","type":"text","width":"50%"},{"id":"c2","label":"Duration","type":"text","width":"20%"},{"id":"c3","label":"Amount (₹)","type":"money","width":"30%"}],"rows":[{"c1":"Pre-Wedding Shoot (Outdoor)","c2":"1 Day","c3":"35000"},{"c1":"Wedding Day Coverage","c2":"Full Day","c3":"75000"},{"c1":"Reception Coverage","c2":"Evening","c3":"40000"},{"c1":"Cinematic Highlight Film","c2":"","c3":"50000"},{"c1":"Premium Album (80 pages)","c2":"","c3":"25000"}]},{"id":"sec-totals","title":"Totals","type":"info-card","fields":[{"id":"f6","label":"Subtotal","type":"money","value":"225000","computed":true},{"id":"f7","label":"GST (18%)","type":"money","value":"40500","computed":true},{"id":"f8","label":"Grand Total","type":"money","value":"265500","computed":true}]},{"id":"sec-terms","title":"Terms & Conditions","type":"terms-list","terms":[{"title":"Advance","body":"50% advance required to confirm booking."},{"title":"Cancellation","body":"Cancellation within 30 days: 50% refund. Less than 15 days: no refund."},{"title":"Delivery","body":"All photos delivered within 30 working days."}]},{"id":"sec-sign","title":"Authorization","type":"signature-row","fields":[{"id":"f9","label":"Studio Signature","type":"signature","value":""},{"id":"f10","label":"Client Signature","type":"signature","value":""}]}]',
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","headingFont":"Playfair Display","bodyFont":"Inter"}}',
  265500, 'INR',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001'
);

-- Doc 2: Verma Wedding Agreement (final)
INSERT INTO public.documents (
  id, tenant_id, folder_id, template_name,
  doc_type, doc_number, client_name, client_id, status,
  sections_json, theme_json,
  total_amount, currency, created_by
)
VALUES (
  '77777777-7777-7777-7777-777777777002',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee001',
  'Agreement',
  'agreement',
  'AGR-2026-001',
  'Verma Family',
  'dddddddd-dddd-dddd-dddd-ddddddddd001',
  'final',
  '[{"id":"sec-client","title":"Client Information","type":"info-card","fields":[{"id":"f1","label":"Client Name","type":"text","value":"Verma Family","required":true},{"id":"f2","label":"Wedding Date","type":"date","value":"2026-12-15","required":true},{"id":"f3","label":"Venue","type":"text","value":"Grand Hyatt, Santacruz, Mumbai","required":false},{"id":"f4","label":"Phone","type":"phone","value":"+91 98765 43210","required":true}]},{"id":"sec-event","title":"Event Details","type":"info-card","fields":[{"id":"f5","label":"Event Type","type":"text","value":"Wedding + Reception","required":true},{"id":"f6","label":"Number of Events","type":"number","value":"3","required":true},{"id":"f7","label":"Expected Guests","type":"number","value":"500","required":false}]},{"id":"sec-services","title":"Services Included","type":"table","columns":[{"id":"c1","label":"Service","type":"text","width":"60%"},{"id":"c2","label":"Details","type":"text","width":"40%"}],"rows":[{"c1":"Pre-Wedding Shoot","c2":"1 day outdoor shoot at Bandra Fort"},{"c1":"Wedding Day Coverage","c2":"2 photographers + 1 videographer, full day"},{"c1":"Reception Coverage","c2":"1 photographer + 1 videographer, evening"},{"c1":"Cinematic Film","c2":"5-7 minute highlight reel"},{"c1":"Album","c2":"Premium 80-page flush-mount album"}]},{"id":"sec-payment","title":"Payment Schedule","type":"table","columns":[{"id":"c3","label":"Milestone","type":"text","width":"40%"},{"id":"c4","label":"Amount (₹)","type":"money","width":"30%"},{"id":"c5","label":"Due Date","type":"text","width":"30%"}],"rows":[{"c3":"Booking Advance","c4":"132750","c5":"On signing"},{"c3":"Second Instalment","c4":"66375","c5":"1 week before event"},{"c3":"Final Payment","c4":"66375","c5":"On delivery"}]},{"id":"sec-terms","title":"Terms & Conditions","type":"terms-list","terms":[{"title":"Scope","body":"This agreement covers all services listed above. Any additional services will be quoted separately."},{"title":"Cancellation","body":"See Standard Photography T&C for cancellation and refund policy."},{"title":"Liability","body":"Sharma Photography is not liable for photos lost due to circumstances beyond control (equipment theft, natural disaster)."},{"title":"Exclusivity","body":"The client agrees not to hire another photographer for the same events without prior discussion."}]},{"id":"sec-sign","title":"Agreement","type":"signature-row","fields":[{"id":"f8","label":"Photographer","type":"signature","value":""},{"id":"f9","label":"Client","type":"signature","value":""}]}]',
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","headingFont":"Playfair Display","bodyFont":"Inter"}}',
  265500, 'INR',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001'
);

-- Doc 3: Verma Invoice (shared)
INSERT INTO public.documents (
  id, tenant_id, folder_id, template_name,
  doc_type, doc_number, client_name, client_id, status,
  sections_json, theme_json,
  total_amount, currency, created_by
)
VALUES (
  '77777777-7777-7777-7777-777777777003',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee001',
  'Invoice',
  'invoice',
  'INV-2026-001',
  'Verma Family',
  'dddddddd-dddd-dddd-dddd-ddddddddd001',
  'shared',
  '[{"id":"sec-client","title":"Bill To","type":"info-card","fields":[{"id":"f1","label":"Client Name","type":"text","value":"Verma Family","required":true},{"id":"f2","label":"Phone","type":"phone","value":"+91 98765 43210","required":true},{"id":"f3","label":"Email","type":"email","value":"priya.verma@gmail.com","required":false},{"id":"f4","label":"Invoice Date","type":"date","value":"2026-06-10","required":true}]},{"id":"sec-items","title":"Services Rendered","type":"table","columns":[{"id":"c1","label":"Service","type":"text","width":"50%"},{"id":"c2","label":"Qty","type":"number","width":"15%"},{"id":"c3","label":"Rate (₹)","type":"money","width":"15%"},{"id":"c4","label":"Amount (₹)","type":"money","width":"20%"}],"rows":[{"c1":"Pre-Wedding Shoot","c2":"1","c3":"35000","c4":"35000"},{"c1":"Wedding Day Coverage","c2":"1","c3":"75000","c4":"75000"},{"c1":"Reception Coverage","c2":"1","c3":"40000","c4":"40000"},{"c1":"Cinematic Highlight Film","c2":"1","c3":"50000","c4":"50000"},{"c1":"Premium Album (80 pages)","c2":"1","c3":"25000","c4":"25000"}]},{"id":"sec-totals","title":"Payment Summary","type":"info-card","fields":[{"id":"f5","label":"Subtotal","type":"money","value":"225000","computed":true},{"id":"f6","label":"GST (18%)","type":"money","value":"40500","computed":true},{"id":"f7","label":"Grand Total","type":"money","value":"265500","computed":true},{"id":"f8","label":"Advance Paid","type":"money","value":"132750"},{"id":"f9","label":"Balance Due","type":"money","value":"132750","computed":true}]},{"id":"sec-payment","title":"Payment Information","type":"info-card","fields":[{"id":"f10","label":"Bank Name","type":"text","value":"HDFC Bank"},{"id":"f11","label":"Account Name","type":"text","value":"Sharma Photography"},{"id":"f12","label":"Account No.","type":"text","value":"50100123456789"},{"id":"f13","label":"IFSC","type":"text","value":"HDFC0001234"},{"id":"f14","label":"UPI","type":"text","value":"ravi@sharmastudios@upi"}]},{"id":"sec-sign","title":"Authorization","type":"signature-row","fields":[{"id":"f15","label":"Authorized Signatory","type":"signature","value":""}]}]',
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","headingFont":"Playfair Display","bodyFont":"Inter"}}',
  265500, 'INR',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001'
);

-- Doc 4: Kapoor Quotation (draft)
INSERT INTO public.documents (
  id, tenant_id, folder_id, template_name,
  doc_type, doc_number, client_name, client_id, status,
  sections_json, theme_json,
  total_amount, currency, created_by
)
VALUES (
  '77777777-7777-7777-7777-777777777004',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee002',
  'Quotation',
  'quotation',
  'QT-2026-002',
  'Kapoor & Sons',
  'dddddddd-dddd-dddd-dddd-ddddddddd002',
  'draft',
  '[{"id":"sec-client","title":"Client Information","type":"info-card","fields":[{"id":"f1","label":"Client Name","type":"text","value":"Kapoor & Sons","required":true},{"id":"f2","label":"Wedding Date","type":"date","value":"","required":true},{"id":"f3","label":"Venue","type":"text","value":"","required":false},{"id":"f4","label":"Phone","type":"phone","value":"+91 87654 32109","required":true},{"id":"f5","label":"Email","type":"email","value":"rahul.kapoor@yahoo.com","required":false}]},{"id":"sec-packages","title":"Photography Packages","type":"table","columns":[{"id":"c1","label":"Service","type":"text","width":"50%"},{"id":"c2","label":"Duration","type":"text","width":"20%"},{"id":"c3","label":"Amount (₹)","type":"money","width":"30%"}],"rows":[{"c1":"Engagement Ceremony","c2":"Half Day","c3":"25000"},{"c1":"Wedding Day Coverage","c2":"Full Day","c3":"65000"},{"c1":"Traditional Album (40 pages)","c2":"","c3":"12000"}]},{"id":"sec-totals","title":"Totals","type":"info-card","fields":[{"id":"f6","label":"Subtotal","type":"money","value":"102000","computed":true},{"id":"f7","label":"GST (18%)","type":"money","value":"18360","computed":true},{"id":"f8","label":"Grand Total","type":"money","value":"120360","computed":true}]},{"id":"sec-terms","title":"Terms & Conditions","type":"terms-list","terms":[{"title":"Advance","body":"50% advance required to confirm booking."},{"title":"Delivery","body":"Photos delivered within 30 working days."}]},{"id":"sec-sign","title":"Authorization","type":"signature-row","fields":[{"id":"f9","label":"Studio","type":"signature","value":""},{"id":"f10","label":"Client","type":"signature","value":""}]}]',
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","headingFont":"Playfair Display","bodyFont":"Inter"}}',
  120360, 'INR',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001'
);

-- Doc 5: Mehra Quotation (final, high value destination wedding)
INSERT INTO public.documents (
  id, tenant_id, folder_id, template_name,
  doc_type, doc_number, client_name, client_id, status,
  sections_json, theme_json,
  total_amount, currency, created_by
)
VALUES (
  '77777777-7777-7777-7777-777777777005',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeee003',
  'Quotation',
  'quotation',
  'QT-2026-003',
  'Mehra Wedding',
  'dddddddd-dddd-dddd-dddd-ddddddddd003',
  'final',
  '[{"id":"sec-client","title":"Client Information","type":"info-card","fields":[{"id":"f1","label":"Client Name","type":"text","value":"Mehra Family","required":true},{"id":"f2","label":"Wedding Date","type":"date","value":"2027-02-14","required":true},{"id":"f3","label":"Venue","type":"text","value":"The Oberoi Udaivilas, Udaipur","required":false},{"id":"f4","label":"Phone","type":"phone","value":"+91 76543 21098","required":true},{"id":"f5","label":"Email","type":"email","value":"anita.mehra@hotmail.com","required":false}]},{"id":"sec-packages","title":"Premium Destination Package","type":"table","columns":[{"id":"c1","label":"Service","type":"text","width":"50%"},{"id":"c2","label":"Duration","type":"text","width":"20%"},{"id":"c3","label":"Amount (₹)","type":"money","width":"30%"}],"rows":[{"c1":"Pre-Wedding Shoot (Udaipur City Palace)","c2":"1 Day","c3":"50000"},{"c1":"Mehendi & Sangeet Coverage","c2":"Evening","c3":"35000"},{"c1":"Haldi Ceremony","c2":"Morning","c3":"20000"},{"c1":"Wedding Day (2 Photographers + 2 Videographers)","c2":"Full Day","c3":"125000"},{"c1":"Reception & Grand Dinner","c2":"Evening","c3":"50000"},{"c1":"Cinematic Wedding Film (10 min)","c2":"","c3":"75000"},{"c1":"Luxury Album (120 pages, Italian binding)","c2":"","c3":"45000"},{"c1":"Drone Coverage","c2":"2 sessions","c3":"30000"}]},{"id":"sec-totals","title":"Totals","type":"info-card","fields":[{"id":"f6","label":"Subtotal","type":"money","value":"430000","computed":true},{"id":"f7","label":"Travel & Stay (3 nights, 3 crew)","type":"money","value":"45000"},{"id":"f8","label":"Sub-total with Travel","type":"money","value":"475000","computed":true},{"id":"f9","label":"GST (18%)","type":"money","value":"85500","computed":true},{"id":"f10","label":"Grand Total","type":"money","value":"560500","computed":true}]},{"id":"sec-terms","title":"Terms & Conditions","type":"terms-list","terms":[{"title":"Advance","body":"50% advance required. Balance due 7 days before travel."},{"title":"Travel","body":"Flights, accommodation (3 nights), and meals for 3 crew members included in travel charges."},{"title":"Cancellation","body":"Due to destination booking, cancellation within 30 days: 25% refund only."},{"title":"Delivery","body":"All photos and films delivered within 45 working days."}]},{"id":"sec-sign","title":"Authorization","type":"signature-row","fields":[{"id":"f11","label":"Studio","type":"signature","value":""},{"id":"f12","label":"Client","type":"signature","value":""}]}]',
  '{"presetId":"royal-maroon","overrides":{"primary":"#8B1A2B","accent":"#D4A574","headingFont":"Playfair Display","bodyFont":"Inter"}}',
  560500, 'INR',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001'
);


-- ══════════════════════════════════════════
-- 10. ACTIVITY LOG (sample entries)
-- ══════════════════════════════════════════
INSERT INTO public.activity_log (id, tenant_id, entity_type, entity_id, user_id, action, metadata_json)
VALUES
('88888888-8888-8888-8888-888888888001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'document', '77777777-7777-7777-7777-777777777001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'document.created', '{"description": "Created quotation for Verma Family"}'),
('88888888-8888-8888-8888-888888888002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'document', '77777777-7777-7777-7777-777777777001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'document.status_changed', '{"old_status": "draft", "new_status": "final"}'),
('88888888-8888-8888-8888-888888888003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'document', '77777777-7777-7777-7777-777777777003', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'document.created', '{"description": "Created invoice for Verma Family"}'),
('88888888-8888-8888-8888-888888888004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'document', '77777777-7777-7777-7777-777777777003', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'document.shared', '{"shared_via": "whatsapp"}'),
('88888888-8888-8888-8888-888888888005', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', 'document', '77777777-7777-7777-7777-777777777005', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'document.created', '{"description": "Created premium quotation for Mehra destination wedding"}');


COMMIT;
