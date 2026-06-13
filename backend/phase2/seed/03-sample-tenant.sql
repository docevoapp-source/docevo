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
-- 2. USER (public profile)
-- ══════════════════════════════════════════
-- NOTE: In production, this row is auto-created by the
-- on_auth_user_created trigger when user signs in via
-- Supabase Auth. For seed, we insert directly.
INSERT INTO public.users (
  id, tenant_id,
  full_name, email, phone, avatar_url, role
)
VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001',
  'Ravi Sharma',
  'ravi@sharmastudios.in',
  '+91 98200 11223',
  NULL,
  'owner'
);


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
INSERT INTO public.activity_log (id, tenant_id, document_id, user_id, action, details)
VALUES
('88888888-8888-8888-8888-888888888001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', '77777777-7777-7777-7777-777777777001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'created', 'Created quotation for Verma Family'),
('88888888-8888-8888-8888-888888888002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', '77777777-7777-7777-7777-777777777001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'status_changed', 'Status changed from draft to final'),
('88888888-8888-8888-8888-888888888003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', '77777777-7777-7777-7777-777777777003', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'created', 'Created invoice for Verma Family'),
('88888888-8888-8888-8888-888888888004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', '77777777-7777-7777-7777-777777777003', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'shared', 'Invoice shared via WhatsApp'),
('88888888-8888-8888-8888-888888888005', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001', '77777777-7777-7777-7777-777777777005', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001', 'created', 'Created premium quotation for Mehra destination wedding');
