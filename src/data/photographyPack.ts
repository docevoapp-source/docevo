// ──────────────────────────────────────────────
// DocCraft — Photography Industry Pack
// ──────────────────────────────────────────────
// Default template bundle for wedding/event
// photographers. Pure data — the generic block
// renderer turns these into themed documents.
// ──────────────────────────────────────────────

import type {
  FieldType,
  IndustryPack,
  Template,
  TemplateField,
  TemplateSection,
} from '../types';
import { getTemplates, saveTemplate, getTemplateCollections, saveTemplateCollection, generateId, getDb } from '../services/database';

// ── Builders ──────────────────────────────────

const PACK_CREATED_AT = '2026-01-01T00:00:00.000Z';

const field = (
  id: string,
  label: string,
  type: FieldType,
  order: number,
  value = '',
  required = false
): TemplateField => ({
  id,
  label,
  type,
  value,
  required,
  options: [],
  order,
});

const tableRow = (
  id: string,
  order: number,
  description: string,
  qty: number,
  rate: number
): TemplateField =>
  field(id, 'row', 'text', order, JSON.stringify({ description, qty, rate }));

const section = (
  id: string,
  title: string,
  type: TemplateSection['type'],
  order: number,
  fields: TemplateField[],
  removable = true
): TemplateSection => ({
  id,
  title,
  type,
  fields,
  visible: true,
  removable,
  order,
});

// ── Quotation Template ────────────────────────

const QUOTATION_TEMPLATE: Template = {
  id: 'tpl-quotation',
  tenantId: 'default',
  name: 'Wedding Quotation',
  subtitle: 'Package quote for wedding shoots',
  icon: 'document-text',
  docType: 'quotation',
  source: 'default-fork',
  collectionId: null,
  industryPackId: 'photography',
  theme: { presetId: 'royal-maroon' },
  numberingKey: 'QT',
  sections: [
    section('sec-q-header', 'Header & Logo', 'header', 0, [
      field('fld-q-tagline', 'Tagline', 'text', 0, 'Crafting timeless wedding stories.'),
    ], false),
    section('sec-q-client', 'Client Information', 'info-card', 1, [
      field('fld-q-client-name', 'Client Name', 'text', 0, '', true),
      field('fld-q-wedding-date', 'Wedding Date', 'date', 1),
      field('fld-q-venue', 'Venue', 'text', 2),
      field('fld-q-phone', 'Phone', 'phone', 3),
    ], false),
    section('sec-q-package', 'Selected Package', 'table', 2, [
      tableRow('fld-q-row-1', 0, 'Wedding Photography', 1, 45000),
      tableRow('fld-q-row-2', 1, 'Cinematic Video', 1, 35000),
      tableRow('fld-q-row-3', 2, 'Drone Coverage', 1, 15000),
      tableRow('fld-q-row-4', 3, 'Premium Album', 1, 12000),
    ], false),
    section('sec-q-terms', 'Terms & Conditions', 'terms-list', 3, [
      field(
        'fld-q-term-1', 'Term', 'multiline', 0,
        '50% advance payment is required to confirm and block the wedding dates.'
      ),
      field(
        'fld-q-term-2', 'Term', 'multiline', 1,
        'Edited photos and the final film will be delivered within 45 working days of the event.'
      ),
      field(
        'fld-q-term-3', 'Term', 'multiline', 2,
        'Travel and accommodation for outstation events are to be arranged or reimbursed by the client.'
      ),
      field(
        'fld-q-term-4', 'Term', 'multiline', 3,
        'Raw footage and unedited photos remain the property of the studio and are not deliverable.'
      ),
    ]),
    section('sec-q-signatures', 'Signatures', 'signature-row', 4, []),
    section('sec-q-footer', 'Document Footer', 'footer', 5, [
      field('fld-q-footer-bl', 'Blessing Line', 'text', 0, 'Thank You For Choosing Us!'),
      field('fld-q-footer-note', 'Footer Note', 'text', 1, ''),
    ], false),
  ],
  createdAt: PACK_CREATED_AT,
  updatedAt: PACK_CREATED_AT,
  deletedAt: null,
};

// ── Invoice Template ──────────────────────────

const INVOICE_TEMPLATE: Template = {
  id: 'tpl-invoice',
  tenantId: 'default',
  name: 'Tax Invoice',
  subtitle: 'GST invoice for delivered services',
  icon: 'receipt',
  docType: 'invoice',
  source: 'default-fork',
  collectionId: null,
  industryPackId: 'photography',
  theme: { presetId: 'royal-maroon' },
  numberingKey: 'INV',
  sections: [
    section('sec-i-header', 'Header & Logo', 'header', 0, [
      field('fld-i-tagline', 'Tagline', 'text', 0, 'Professional photography services'),
    ], false),
    section('sec-i-billto', 'Bill To', 'info-card', 1, [
      field('fld-i-client-name', 'Client Name', 'text', 0, '', true),
      field('fld-i-address', 'Address', 'multiline', 1),
      field('fld-i-phone', 'Phone', 'phone', 2),
      field('fld-i-gstin', 'GSTIN', 'text', 3),
    ], false),
    section('sec-i-services', 'Services', 'table', 2, [
      tableRow('fld-i-row-1', 0, 'Wedding Photography & Video Package', 1, 95000),
      tableRow('fld-i-row-2', 1, 'Additional Album Copy', 1, 8000),
    ], false),
    section('sec-i-payment', 'Payment Details', 'info-card', 3, [
      field('fld-i-bank', 'Bank Name', 'text', 0),
      field('fld-i-account', 'Account No', 'text', 1),
      field('fld-i-ifsc', 'IFSC', 'text', 2),
      field('fld-i-upi', 'UPI ID', 'text', 3),
    ]),
    section('sec-i-terms', 'Terms', 'terms-list', 4, [
      field(
        'fld-i-term-1', 'Term', 'multiline', 0,
        'Payment is due within 7 days of the invoice date.'
      ),
      field(
        'fld-i-term-2', 'Term', 'multiline', 1,
        'Please quote the invoice number when making the payment.'
      ),
    ]),
    section('sec-i-footer', 'Document Footer', 'footer', 5, [
      field('fld-i-footer-bl', 'Blessing Line', 'text', 0, 'Thank You For Your Business!'),
      field('fld-i-footer-note', 'Footer Note', 'text', 1, ''),
    ], false),
  ],
  createdAt: PACK_CREATED_AT,
  updatedAt: PACK_CREATED_AT,
  deletedAt: null,
};

// ── Receipt Template ──────────────────────────

const RECEIPT_TEMPLATE: Template = {
  id: 'tpl-receipt',
  tenantId: 'default',
  name: 'Payment Receipt',
  subtitle: 'Acknowledge advance or final payment',
  icon: 'receipt-outline',
  docType: 'receipt',
  source: 'default-fork',
  collectionId: null,
  industryPackId: 'photography',
  theme: { presetId: 'royal-maroon' },
  numberingKey: 'RCT',
  sections: [
    section('sec-r-header', 'Header & Logo', 'header', 0, [
      field('fld-r-tagline', 'Tagline', 'text', 0, 'Thank you for your business'),
    ], false),
    section('sec-r-from', 'Received From', 'info-card', 1, [
      field('fld-r-client-name', 'Client Name', 'text', 0, '', true),
      field('fld-r-phone', 'Phone', 'phone', 1),
    ], false),
    section('sec-r-payment', 'Payment', 'table', 2, [
      tableRow('fld-r-row-1', 0, 'Advance Payment', 1, 50000),
    ], false),
    section('sec-r-note', 'Note', 'text-block', 3, [
      field(
        'fld-r-note-1', 'Note', 'multiline', 0,
        'Thank you for your payment. This receipt confirms the amount received towards your booking. The balance is payable before final delivery.'
      ),
    ]),
    section('sec-r-footer', 'Document Footer', 'footer', 4, [
      field('fld-r-footer-bl', 'Blessing Line', 'text', 0, 'Thank You For Your Trust!'),
      field('fld-r-footer-note', 'Footer Note', 'text', 1, ''),
    ], false),
  ],
  createdAt: PACK_CREATED_AT,
  updatedAt: PACK_CREATED_AT,
  deletedAt: null,
};

// ── The Pack ──────────────────────────────────

export const PHOTOGRAPHY_PACK: IndustryPack = {
  id: 'photography',
  version: '1.0.0',
  name: 'Photography & Films',
  icon: 'camera',
  docTypes: ['quotation', 'invoice', 'receipt'],
  labels: {
    quotation: 'Quotation',
    invoice: 'Invoice',
    receipt: 'Receipt',
  },
  templates: [QUOTATION_TEMPLATE, INVOICE_TEMPLATE, RECEIPT_TEMPLATE],
  termSets: [
    {
      id: 'terms-photography-standard',
      tenantId: 'default',
      name: 'Standard Photography Terms',
      terms: [
        '50% advance payment is required to confirm and block the wedding dates.',
        'Edited photos and the final film will be delivered within 45 working days of the event.',
        'Travel and accommodation for outstation events are to be arranged or reimbursed by the client.',
        'Raw footage and unedited photos remain the property of the studio and are not deliverable.',
      ],
      createdAt: PACK_CREATED_AT,
      updatedAt: PACK_CREATED_AT,
      deletedAt: null,
    },
  ],
};

// ── Seeding ───────────────────────────────────

/**
 * Insert the photography pack templates for a tenant
 * if that tenant has no templates yet. Safe to call
 * on every app start.
 */
export const seedTemplatesIfEmpty = async (
  tenantId: string
): Promise<void> => {
  try {
    const existing = await getTemplates(tenantId);
    if (existing.length > 0) {
      // Ensure default collection exists and assign any unassigned default templates
      await ensureDefaultCollection(tenantId);
      return;
    }

    // Create default collection first
    const now = new Date().toISOString();
    const collectionId = 'coll-photography-default';
    await saveTemplateCollection({
      id: collectionId,
      tenantId,
      name: 'Photography & Films',
      description: 'Default templates for photography and film businesses',
      icon: 'camera',
      color: '#2F5AF3',
      source: 'default',
      position: 0,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });

    for (const template of PHOTOGRAPHY_PACK.templates) {
      await saveTemplate({ ...template, tenantId, collectionId });
    }
  } catch (error) {
    console.error('Failed to seed photography pack templates:', error);
  }
};

const ensureDefaultCollection = async (tenantId: string): Promise<void> => {
  try {
    const now = new Date().toISOString();
    const collections = await getTemplateCollections(tenantId);
    if (!collections.some(c => c.id === 'coll-photography-default')) {
      await saveTemplateCollection({
        id: 'coll-photography-default',
        tenantId,
        name: 'Photography & Films',
        description: 'Default templates for photography and film businesses',
        icon: 'camera',
        color: '#2F5AF3',
        source: 'default',
        position: 0,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      });
    }
    // Backfill: assign existing photography templates that lost their collection_id
    const db = await getDb();
    await db.runAsync(
      `UPDATE templates SET collection_id = 'coll-photography-default', updated_at = ?
       WHERE tenant_id = ? AND id IN ('tpl-quotation', 'tpl-invoice', 'tpl-receipt') AND collection_id IS NULL`,
      [now, tenantId]
    );
  } catch {}
};
