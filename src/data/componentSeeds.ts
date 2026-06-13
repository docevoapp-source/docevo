import type { ComponentType, ComponentPreset, BlockStyleOverrides, FieldSchemaDef } from '../types';
import {
  getDb,
  getComponentTypes,
  getExistingPresetIds,
  saveComponentType,
  saveComponentPreset,
} from '../services/database';

const SEED_DATE = '2026-01-01T00:00:00.000Z';

const ct = (
  id: string,
  label: string,
  description: string,
  icon: string,
  category: ComponentType['category'],
  fieldSchema: FieldSchemaDef[],
  defaultPresetId: string,
  sortOrder: number
): ComponentType => ({
  id,
  label,
  description,
  icon,
  category,
  fieldSchemaJson: fieldSchema,
  defaultPresetId,
  sortOrder,
  isSystem: true,
  createdAt: SEED_DATE,
  updatedAt: SEED_DATE,
  deletedAt: null,
});

const preset = (
  id: string,
  componentTypeId: string,
  name: string,
  description: string,
  layout: string,
  style: BlockStyleOverrides,
  options: Record<string, unknown>,
  isDefault: boolean,
  sortOrder: number
): ComponentPreset => ({
  id,
  componentTypeId,
  tenantId: null,
  name,
  description,
  layout,
  styleJson: style,
  optionsJson: options,
  thumbnailUri: null,
  isDefault,
  sortOrder,
  createdAt: SEED_DATE,
  updatedAt: SEED_DATE,
  deletedAt: null,
});

// ── Component Type Definitions ────────────────

const COMPONENT_TYPES: ComponentType[] = [
  ct(
    'header', 'Header', 'Business header with logo and contact info',
    'business-outline', 'structure',
    [
      { key: 'businessName', label: 'Business Name', type: 'text', required: true },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'phone', label: 'Phone', type: 'phone' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'city', label: 'City', type: 'text' },
    ],
    'header-classic', 0
  ),
  ct(
    'info-card', 'Info Card', 'Key-value fields like client details',
    'person-outline', 'data',
    [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Value', type: 'text' },
    ],
    'info-card-grid', 1
  ),
  ct(
    'table', 'Line Items', 'Table with description, qty, rate, amount',
    'grid-outline', 'data',
    [
      { key: 'description', label: 'Description', type: 'text', required: true },
      { key: 'qty', label: 'Qty', type: 'number', defaultValue: '1' },
      { key: 'rate', label: 'Rate', type: 'money' },
    ],
    'table-standard', 2
  ),
  ct(
    'terms-list', 'Terms & Conditions', 'Numbered or bulleted list of clauses',
    'list-outline', 'content',
    [
      { key: 'term', label: 'Term', type: 'multiline' },
    ],
    'terms-numbered', 3
  ),
  ct(
    'text-block', 'Text Block', 'Free-form paragraph or note',
    'document-text-outline', 'content',
    [
      { key: 'content', label: 'Content', type: 'multiline' },
    ],
    'text-paragraph', 4
  ),
  ct(
    'signature-row', 'Signature', 'Sign-off lines for client and business',
    'pencil-outline', 'structure',
    [
      { key: 'leftLabel', label: 'Left Label', type: 'text', defaultValue: 'Client Signature' },
      { key: 'rightLabel', label: 'Right Label', type: 'text', defaultValue: 'Authorized Signatory' },
    ],
    'signature-dual', 5
  ),
  ct(
    'checklist', 'Checklist', 'Tickable checkbox items',
    'checkbox-outline', 'content',
    [
      { key: 'item', label: 'Item', type: 'text' },
    ],
    'checklist-checkbox', 6
  ),
  ct(
    'image-block', 'Image', 'Full-width or inset image from gallery',
    'image-outline', 'media',
    [
      { key: 'imageUri', label: 'Image', type: 'text' },
      { key: 'caption', label: 'Caption', type: 'text' },
    ],
    'image-full-width', 7
  ),
  ct(
    'divider', 'Divider', 'Horizontal rule to separate sections',
    'remove-outline', 'decoration',
    [],
    'divider-thin', 8
  ),
  ct(
    'spacer', 'Spacer', 'Vertical gap between blocks',
    'resize-outline', 'decoration',
    [],
    'spacer-medium', 9
  ),
  ct(
    'page-break', 'Page Break', 'Force content to start on a new page',
    'return-down-forward-outline', 'decoration',
    [],
    'page-break-default', 10
  ),
  ct(
    'footer', 'Footer', 'Closing message and motif at the bottom of the document',
    'ribbon-outline', 'structure',
    [
      { key: 'blessingLine', label: 'Blessing Line', type: 'text', defaultValue: 'Thank You For Business With Us!' },
      { key: 'footerNote', label: 'Footer Note', type: 'text' },
    ],
    'footer-blessing', 11
  ),
];

// ── System Presets ─────────────────────────────

const SYSTEM_PRESETS: ComponentPreset[] = [
  // ── Header Presets ──
  preset('header-classic', 'header', 'Classic', 'Logo left, info right', 'left-right',
    { backgroundColor: 'transparent', textColor: '#2D2D2D', accentColor: '#8B0000', alignment: 'left' },
    { showLogo: true, showTagline: true, showContactStrip: true, logoPosition: 'left' },
    true, 0
  ),
  preset('header-centered', 'header', 'Centered', 'Logo top center, info below', 'center',
    { backgroundColor: 'transparent', textColor: '#2D2D2D', accentColor: '#8B0000', alignment: 'center' },
    { showLogo: true, showTagline: true, showContactStrip: true, logoPosition: 'center' },
    false, 1
  ),
  preset('header-bold', 'header', 'Bold Banner', 'Colored banner behind name', 'banner',
    { backgroundColor: '#8B0000', textColor: '#FFFFFF', accentColor: '#D4A574', borderRadius: 0, paddingTop: 24, paddingBottom: 24, paddingHorizontal: 24, alignment: 'center' },
    { showLogo: true, showTagline: true, showContactStrip: false, logoPosition: 'center' },
    false, 2
  ),
  preset('header-minimal', 'header', 'Minimal', 'Text only, clean look', 'text-only',
    { backgroundColor: 'transparent', textColor: '#2D2D2D', alignment: 'left', titleSize: 14, bodySize: 11 },
    { showLogo: false, showTagline: false, showContactStrip: true, logoPosition: 'left' },
    false, 3
  ),

  // ── Info Card Presets ──
  preset('info-card-grid', 'info-card', 'Grid', '2-column grid layout', '2-col',
    { backgroundColor: '#F9F5F0', borderRadius: 6, paddingTop: 14, paddingBottom: 14, paddingHorizontal: 16 },
    { columns: 2 },
    true, 0
  ),
  preset('info-card-stacked', 'info-card', 'Stacked', 'Single column list', '1-col',
    { backgroundColor: '#F9F5F0', borderRadius: 6, paddingTop: 14, paddingBottom: 14, paddingHorizontal: 16 },
    { columns: 1 },
    false, 1
  ),
  preset('info-card-bordered', 'info-card', 'Bordered', 'White card with border', 'bordered',
    { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderWidth: 1, borderRadius: 8, paddingTop: 16, paddingBottom: 16, paddingHorizontal: 16 },
    { columns: 2 },
    false, 2
  ),

  // ── Table Presets ──
  preset('table-standard', 'table', 'Standard', 'Full grid with colored header', 'full-grid',
    { accentColor: '#8B0000' },
    { showTax: true, showDiscount: false, currencySymbol: '₹', headerStyle: 'filled' },
    true, 0
  ),
  preset('table-zebra', 'table', 'Zebra', 'Alternating row colors', 'alt-rows',
    { accentColor: '#8B0000' },
    { showTax: true, showDiscount: false, currencySymbol: '₹', headerStyle: 'filled' },
    false, 1
  ),
  preset('table-minimal', 'table', 'Clean', 'Horizontal lines only', 'lines-only',
    { accentColor: '#8B0000' },
    { showTax: true, showDiscount: true, currencySymbol: '₹', headerStyle: 'lined' },
    false, 2
  ),

  // ── Terms Presets ──
  preset('terms-numbered', 'terms-list', 'Numbered', 'Ordered list 1. 2. 3.', 'numbered',
    { textColor: '#6B7280', bodySize: 12 },
    { listStyle: 'decimal' },
    true, 0
  ),
  preset('terms-bulleted', 'terms-list', 'Bulleted', 'Bullet points', 'bulleted',
    { textColor: '#6B7280', bodySize: 12 },
    { listStyle: 'disc' },
    false, 1
  ),

  // ── Text Block Presets ──
  preset('text-paragraph', 'text-block', 'Paragraph', 'Plain paragraph text', 'paragraph',
    { textColor: '#2D2D2D', bodySize: 13 },
    {},
    true, 0
  ),
  preset('text-quote', 'text-block', 'Quote Box', 'Styled callout with left border', 'quote-box',
    { backgroundColor: '#F9F5F0', textColor: '#2D2D2D', borderColor: '#8B0000', borderWidth: 3, borderRadius: 4, paddingTop: 12, paddingBottom: 12, paddingHorizontal: 16, bodySize: 13 },
    { showQuoteIcon: true },
    false, 1
  ),
  preset('text-note', 'text-block', 'Note', 'Light background info box', 'note',
    { backgroundColor: '#EEF2FF', textColor: '#3B4ECC', borderRadius: 8, paddingTop: 12, paddingBottom: 12, paddingHorizontal: 16, bodySize: 12 },
    { showIcon: true, iconName: 'information-circle-outline' },
    false, 2
  ),

  // ── Signature Presets ──
  preset('signature-dual', 'signature-row', 'Dual', 'Two signature columns', 'dual',
    {},
    { columns: 2, showDate: true },
    true, 0
  ),
  preset('signature-single', 'signature-row', 'Single', 'One centered signature', 'single',
    { alignment: 'center' },
    { columns: 1, showDate: true },
    false, 1
  ),

  // ── Checklist Presets ──
  preset('checklist-checkbox', 'checklist', 'Checkbox', 'Square checkboxes', 'checkbox',
    { textColor: '#2D2D2D', bodySize: 13 },
    { markerStyle: 'checkbox' },
    true, 0
  ),
  preset('checklist-circle', 'checklist', 'Circle', 'Circle markers', 'circle',
    { textColor: '#2D2D2D', bodySize: 13 },
    { markerStyle: 'circle' },
    false, 1
  ),

  // ── Image Presets ──
  preset('image-full-width', 'image-block', 'Full Width', 'Edge-to-edge image', 'full-width',
    { borderRadius: 0 },
    { fit: 'cover', showCaption: false },
    true, 0
  ),
  preset('image-inset', 'image-block', 'Inset', 'Padded with caption', 'inset',
    { borderRadius: 8, paddingTop: 8, paddingBottom: 8, paddingHorizontal: 16 },
    { fit: 'contain', showCaption: true },
    false, 1
  ),

  // ── Divider Presets ──
  preset('divider-thin', 'divider', 'Thin Line', 'Subtle 1px rule', 'thin',
    { accentColor: '#E2E8F0', paddingTop: 8, paddingBottom: 8 },
    { thickness: 1, style: 'solid' },
    true, 0
  ),
  preset('divider-accent', 'divider', 'Accent', 'Thick colored line', 'accent',
    { accentColor: '#8B0000', paddingTop: 12, paddingBottom: 12 },
    { thickness: 3, style: 'solid' },
    false, 1
  ),
  preset('divider-dotted', 'divider', 'Dotted', 'Dotted separator', 'dotted',
    { accentColor: '#CBD5E1', paddingTop: 8, paddingBottom: 8 },
    { thickness: 2, style: 'dotted' },
    false, 2
  ),

  // ── Spacer Presets ──
  preset('spacer-small', 'spacer', 'Small', '12px gap', 'small',
    { paddingTop: 6, paddingBottom: 6 },
    { height: 12 },
    false, 0
  ),
  preset('spacer-medium', 'spacer', 'Medium', '24px gap', 'medium',
    { paddingTop: 12, paddingBottom: 12 },
    { height: 24 },
    true, 1
  ),
  preset('spacer-large', 'spacer', 'Large', '48px gap', 'large',
    { paddingTop: 24, paddingBottom: 24 },
    { height: 48 },
    false, 2
  ),

  // ── Page Break Presets ──
  preset('page-break-default', 'page-break', 'Page Break', 'Start new page', 'default',
    {},
    {},
    true, 0
  ),

  // ── Footer Presets ──
  preset('footer-blessing', 'footer', 'Blessing', 'Thank you message with motif', 'blessing',
    { textColor: '#6B7280', alignment: 'center', bodySize: 11 },
    { showMotif: true, showDivider: true },
    true, 0
  ),
  preset('footer-minimal', 'footer', 'Minimal', 'Simple centered text only', 'minimal',
    { textColor: '#9CA3AF', alignment: 'center', bodySize: 10 },
    { showMotif: false, showDivider: false },
    false, 1
  ),
  preset('footer-formal', 'footer', 'Formal', 'Divider line with contact info', 'formal',
    { textColor: '#4B5563', alignment: 'center', bodySize: 11 },
    { showMotif: true, showDivider: true },
    false, 2
  ),
];

// ── Seed Function ──────────────────────────────

export const seedComponentSystem = async (): Promise<void> => {
  try {
    const database = await getDb();

    // Run everything in a single transaction so it's fast and atomic.
    await database.withTransactionAsync(async () => {
      const existingTypes = await getComponentTypes();
      const existingTypeIds = new Set(existingTypes.map((t) => t.id));

      if (existingTypes.length === 0) {
        // Fresh install — insert all types then all presets sequentially.
        for (const type of COMPONENT_TYPES) {
          await saveComponentType(type);
        }
        for (const p of SYSTEM_PRESETS) {
          await saveComponentPreset(p);
        }
      } else {
        // Additive update — find which types are new.
        const newTypes = COMPONENT_TYPES.filter((t) => !existingTypeIds.has(t.id));
        for (const type of newTypes) {
          await saveComponentType(type);
        }

        // One batch query to find which system preset IDs are missing.
        const allPresetIds = SYSTEM_PRESETS.map((p) => p.id);
        const existingPresetIds = await getExistingPresetIds(allPresetIds);
        const missingPresets = SYSTEM_PRESETS.filter((p) => !existingPresetIds.has(p.id));
        for (const p of missingPresets) {
          await saveComponentPreset(p);
        }
      }
    });
  } catch (error) {
    console.error('Failed to seed component system:', error);
  }
};
