// ──────────────────────────────────────────────
// Shared mock template for the Templates module
// ──────────────────────────────────────────────
// Used as a standalone fallback whenever a real
// template cannot be loaded from the database, so
// the Templates screens render correctly on their
// own. Mirrors the "Service Proposal / Royal Quote"
// reference used across the Stitch designs.
// ──────────────────────────────────────────────

import type { Template, TemplateField, TemplateSection } from '../../types';

const NOW = new Date('2026-05-20T10:00:00.000Z').toISOString();

const field = (
  id: string,
  label: string,
  type: TemplateField['type'],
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

const tableRow = (
  id: string,
  order: number,
  description: string,
  qty: number,
  rate: number
): TemplateField =>
  field(id, 'row', 'text', order, JSON.stringify({ description, qty, rate }));

/**
 * Builds a self-contained "Royal Quote" mock template
 * so the Templates screens work without a DB row.
 */
export const buildMockTemplate = (templateId = 'tpl-royal-quote'): Template => ({
  id: templateId,
  tenantId: 'default',
  name: 'Royal Quote',
  subtitle: 'Premium proposal for high-value bookings',
  icon: 'document-text',
  docType: 'quotation',
  source: 'default-fork',
  collectionId: null,
  industryPackId: 'photography',
  theme: { presetId: 'royal-maroon' },
  numberingKey: 'QT',
  sections: [
    section(
      'sec-header',
      'Header & Logo',
      'text-block',
      0,
      [
        field(
          'fld-header-1',
          'Tagline',
          'text',
          0,
          'Crafting timeless wedding stories.'
        ),
      ],
      false
    ),
    section(
      'sec-client',
      'Client Info',
      'info-card',
      1,
      [
        field('fld-client-name', 'Client Name', 'text', 0, 'Sharma Wedding', true),
        field('fld-client-date', 'Wedding Date', 'date', 1, '21 Nov 2026'),
        field('fld-client-venue', 'Venue', 'text', 2, 'Taj Palace, Udaipur'),
        field('fld-client-phone', 'Phone', 'phone', 3, '+91 98765 43210'),
      ],
      false
    ),
    section(
      'sec-package',
      'Package Table',
      'table',
      2,
      [
        tableRow('fld-row-1', 0, 'Wedding Photography (2 days)', 1, 45000),
        tableRow('fld-row-2', 1, 'Cinematic Wedding Film', 1, 60000),
        tableRow('fld-row-3', 2, 'Premium Album (40 pages)', 2, 8000),
      ],
      true
    ),
    section(
      'sec-terms',
      'Terms & Conditions',
      'terms-list',
      3,
      [
        field(
          'fld-term-1',
          'Term',
          'multiline',
          0,
          '50% advance to confirm and block the wedding dates.'
        ),
        field(
          'fld-term-2',
          'Term',
          'multiline',
          1,
          'Deliverables shared within 6–8 weeks of the event date.'
        ),
        field(
          'fld-term-3',
          'Term',
          'multiline',
          2,
          'Outstation travel and stay charged at actuals.'
        ),
      ],
      true
    ),
  ],
  thumbnailUri: undefined,
  createdAt: NOW,
  updatedAt: NOW,
  deletedAt: null,
});
