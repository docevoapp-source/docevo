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
