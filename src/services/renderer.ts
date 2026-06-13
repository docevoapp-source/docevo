// ──────────────────────────────────────────────
// DocCraft — Generic Block Renderer
// ──────────────────────────────────────────────
// Converts a document (sections + theme snapshot)
// into a single themed HTML string. Used by BOTH
// the WebView preview and expo-print PDF export so
// what you see is exactly what gets exported.
// ──────────────────────────────────────────────

import type {
  BlockStyleOverrides,
  TableColumn,
  TableConfig,
  TemplateField,
  TemplateSection,
  ThemeConfig,
  ThemeTokens,
} from '../types';
import { getPresetTokens } from '../theme/presets';
import { formatDate, formatINR } from '../utils/format';

// ── Input Shapes ──────────────────────────────

export interface RenderableDocument {
  sections: TemplateSection[];
  theme: ThemeConfig;
  templateName?: string;
  docNumber?: string | null;
  clientName?: string | null;
}

export interface BusinessInfo {
  name?: string;
  ownerName?: string;
  phone?: string;
  email?: string;
  city?: string;
  address?: string;
  gstNo?: string;
  logoUri?: string;
}

interface ResolvedTheme extends ThemeTokens {
  footerText: string;
  blessingLine: string;
}

interface HeaderVisibility {
  showOwner: boolean;
  showAddress: boolean;
  showContact: boolean;
  showGst: boolean;
}

interface TableRow {
  description: string;
  qty: number;
  rate: number;
}

// ── Theme Resolution ──────────────────────────

const resolveTheme = (config: ThemeConfig): ResolvedTheme => {
  const base = getPresetTokens(config.presetId);
  const o = config.overrides ?? {};

  return {
    ...base,
    primary: o.primary ?? base.primary,
    accent: o.accent ?? base.accent,
    bgPage: o.background ?? base.bgPage,
    bgSoft: o.bgSoft ?? base.bgSoft,
    headingFont: o.headingFont ?? base.headingFont,
    bodyFont: o.bodyFont ?? base.bodyFont,
    borderStyle: o.borderStyle ?? base.borderStyle,
    headerStyle: o.headerStyle ?? base.headerStyle,
    tableStyle: o.tableStyle ?? base.tableStyle,
    footerText: o.footerText ?? '',
    blessingLine: o.blessingLine ?? '',
  };
};

// ── Helpers ───────────────────────────────────

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || 'D';

const sortedVisibleSections = (
  sections: TemplateSection[]
): TemplateSection[] =>
  sections
    .filter((s) => s.visible !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

const sortedFields = (fields: TemplateField[]): TemplateField[] =>
  fields.slice().sort((a, b) => a.order - b.order);

const parseTableRow = (value: string): TableRow | null => {
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const row = parsed as Record<string, unknown>;
    if (typeof row.description !== 'string') {
      return null;
    }
    const qty = Number(row.qty);
    const rate = Number(row.rate);
    if (!Number.isFinite(qty) || !Number.isFinite(rate)) {
      return null;
    }
    return { description: row.description, qty, rate };
  } catch {
    return null;
  }
};

// ── Block Renderers ───────────────────────────

const renderSectionTitle = (title: string, t: ResolvedTheme): string => {
  if (!title) {
    return '';
  }
  return `
    <h3 class="section-title">
      <span class="motif">${escapeHtml(t.motif)}</span>${escapeHtml(title)}
    </h3>`;
};

const renderInfoCard = (section: TemplateSection): string => {
  const cells = sortedFields(section.fields)
    .filter((f) => f.value.trim() !== '')
    .map(
      (f) => `
      <div class="info-cell">
        <div class="info-label">${escapeHtml(f.label)}</div>
        <div class="info-value">${escapeHtml(f.value)}</div>
      </div>`
    )
    .join('');

  if (!cells) {
    return '';
  }
  return `<div class="info-grid">${cells}</div>`;
};

const DEFAULT_TABLE_COLUMNS: TableColumn[] = [
  { id: 'description', label: 'Description', type: 'text', role: 'description' },
  { id: 'qty', label: 'Qty', type: 'number', role: 'quantity' },
  { id: 'rate', label: 'Rate', type: 'money', role: 'rate' },
  { id: 'amount', label: 'Amount', type: 'money', role: 'amount' },
];

const getTableCfg = (section: TemplateSection): TableConfig => {
  const opts = section.typeOptions as Record<string, unknown> | undefined;
  if (opts?.tableConfig) {
    const cfg = opts.tableConfig as TableConfig;
    if (cfg.columns && cfg.columns.length > 0) return cfg;
  }
  return { columns: DEFAULT_TABLE_COLUMNS, showGst: true, gstPercent: 18 };
};

const parseRowDataForRenderer = (value: string): Record<string, unknown> => {
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed === 'object' && parsed !== null) return parsed as Record<string, unknown>;
  } catch { /* fallthrough */ }
  return {};
};

const computeAmount = (rowData: Record<string, unknown>, columns: TableColumn[]): number => {
  const qtyCol = columns.find((c) => c.role === 'quantity');
  const rateCol = columns.find((c) => c.role === 'rate');
  if (qtyCol && rateCol) {
    const qty = Number(rowData[qtyCol.id]) || 0;
    const rate = Number(rowData[rateCol.id]) || 0;
    return qty * rate;
  }
  return 0;
};

const renderTable = (section: TemplateSection, t: ResolvedTheme): string => {
  const cfg = getTableCfg(section);
  const { columns } = cfg;

  const rawRows = sortedFields(section.fields)
    .filter((f) => f.label === 'row')
    .map((f) => parseRowDataForRenderer(f.value));

  // Backward compat: if no 'row' label fields, try the old parseTableRow
  let rows: Record<string, unknown>[] = rawRows;
  if (rows.length === 0) {
    rows = sortedFields(section.fields)
      .map((f) => parseTableRow(f.value))
      .filter((r): r is TableRow => r !== null)
      .map((r) => ({ description: r.description, qty: r.qty, rate: r.rate } as Record<string, unknown>));
  }

  if (rows.length === 0) return '';

  const hasAmountCol = columns.some((c) => c.role === 'amount');

  const headerCells = columns.map((col) => {
    const cls = col.role === 'description' ? 'th-desc' : 'th-num';
    return `<th class="${cls}">${escapeHtml(col.label)}</th>`;
  }).join('');

  const bodyRows = rows.map((rowData, i) => {
    const zebra = t.tableStyle === 'filled' && i % 2 === 1 ? ' class="zebra"' : '';
    const cells = columns.map((col) => {
      if (col.role === 'amount') {
        const amt = computeAmount(rowData, columns);
        return `<td class="td-num td-amount">${formatINR(amt)}</td>`;
      }
      if (col.role === 'description') {
        const val = rowData[col.id];
        return `<td class="td-desc">${escapeHtml(String(val ?? ''))}</td>`;
      }
      const val = rowData[col.id];
      if (col.type === 'money') return `<td class="td-num">${formatINR(Number(val) || 0)}</td>`;
      if (col.type === 'number') return `<td class="td-num">${val ?? 0}</td>`;
      return `<td class="td-desc">${escapeHtml(String(val ?? ''))}</td>`;
    }).join('');
    return `<tr${zebra}>${cells}</tr>`;
  }).join('');

  let totalsHtml = '';
  if (hasAmountCol) {
    const subtotal = rows.reduce((sum, rd) => sum + computeAmount(rd, columns), 0);
    const gstPercent = cfg.gstPercent ?? 18;
    const gst = cfg.showGst ? Math.round(subtotal * (gstPercent / 100)) : 0;
    const grandTotal = subtotal + gst;

    totalsHtml = `
    <div class="totals">
      <div class="total-row">
        <span class="total-label">Subtotal</span>
        <span class="total-value">${formatINR(subtotal)}</span>
      </div>
      ${cfg.showGst ? `<div class="total-row">
        <span class="total-label">GST ${gstPercent}%</span>
        <span class="total-value">${formatINR(gst)}</span>
      </div>` : ''}
      <div class="total-row grand">
        <span class="total-label">Grand Total</span>
        <span class="total-value">${formatINR(grandTotal)}</span>
      </div>
    </div>`;
  }

  return `
    <table class="doc-table">
      <thead><tr>${headerCells}</tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>
    ${totalsHtml}`;
};

const renderTermsList = (section: TemplateSection): string => {
  const items = sortedFields(section.fields)
    .filter((f) => f.value.trim() !== '')
    .map((f) => `<li>${escapeHtml(f.value)}</li>`)
    .join('');

  if (!items) {
    return '';
  }
  return `<ol class="terms-list">${items}</ol>`;
};

const renderTextBlock = (section: TemplateSection): string => {
  const paragraphs = sortedFields(section.fields)
    .filter((f) => f.value.trim() !== '')
    .map((f) => `<p class="text-block">${escapeHtml(f.value)}</p>`)
    .join('');
  return paragraphs;
};

const renderSignatureRow = (
  businessName: string
): string => `
    <div class="signature-row">
      <div class="signature-cell">
        <div class="signature-line"></div>
        <div class="signature-label">Client Signature</div>
      </div>
      <div class="signature-cell">
        <div class="signature-line"></div>
        <div class="signature-label">${escapeHtml(businessName)}</div>
      </div>
    </div>`;

const renderChecklist = (section: TemplateSection): string => {
  const items = sortedFields(section.fields)
    .filter((f) => f.value.trim() !== '')
    .map(
      (f) =>
        `<li class="check-item"><span class="check-box">☐</span>${escapeHtml(f.value)}</li>`
    )
    .join('');

  if (!items) {
    return '';
  }
  return `<ul class="checklist">${items}</ul>`;
};

const renderImageBlock = (section: TemplateSection): string => {
  const imageField = section.fields.find((f) => f.label === 'Image' || f.type === 'text');
  const captionField = section.fields.find((f) => f.label === 'Caption');
  if (!imageField?.value) return '<div class="image-placeholder">[Image]</div>';
  const caption = captionField?.value
    ? `<p class="image-caption">${escapeHtml(captionField.value)}</p>`
    : '';
  return `<div class="image-block"><img src="${escapeHtml(imageField.value)}" class="block-image" />${caption}</div>`;
};

const renderDivider = (section: TemplateSection): string => {
  const thickness = (section.typeOptions as Record<string, unknown> | undefined)?.thickness ?? 1;
  const style = (section.typeOptions as Record<string, unknown> | undefined)?.style ?? 'solid';
  const color = section.styleOverrides?.accentColor ?? 'var(--accent)';
  return `<hr class="doc-divider" style="border-top: ${thickness}px ${style} ${color}; border-bottom: none;" />`;
};

const renderSpacer = (section: TemplateSection): string => {
  const height = (section.typeOptions as Record<string, unknown> | undefined)?.height ?? 24;
  return `<div class="doc-spacer" style="height: ${height}px;"></div>`;
};

const renderPageBreak = (): string =>
  '<div class="doc-page-break"></div>';

const buildBlockInlineVars = (o: BlockStyleOverrides): string => {
  const vars: string[] = [];
  if (o.backgroundColor) vars.push(`--block-bg: ${o.backgroundColor}`);
  if (o.textColor) vars.push(`--block-text: ${o.textColor}`);
  if (o.accentColor) vars.push(`--block-accent: ${o.accentColor}`);
  if (o.borderColor) vars.push(`--block-border-color: ${o.borderColor}`);
  if (o.borderWidth !== undefined) vars.push(`--block-border-width: ${o.borderWidth}px`);
  if (o.borderRadius !== undefined) vars.push(`--block-radius: ${o.borderRadius}px`);
  if (o.paddingTop !== undefined) vars.push(`--block-pad-top: ${o.paddingTop}px`);
  if (o.paddingBottom !== undefined) vars.push(`--block-pad-bottom: ${o.paddingBottom}px`);
  if (o.paddingHorizontal !== undefined) vars.push(`--block-pad-h: ${o.paddingHorizontal}px`);
  if (o.titleSize) vars.push(`--block-title-size: ${o.titleSize}px`);
  if (o.bodySize) vars.push(`--block-body-size: ${o.bodySize}px`);
  if (o.alignment) vars.push(`--block-align: ${o.alignment}`);
  return vars.join('; ');
};

const renderHeaderBlock = (section: TemplateSection, t: ResolvedTheme): string => {
  const titleField = section.fields.find((f) => f.label === 'Title' || f.label === 'Heading');
  const subtitleField = section.fields.find((f) => f.label === 'Subtitle' || f.label === 'Subheading');
  const title = titleField?.value || section.title;
  const subtitle = subtitleField?.value;
  const align = section.styleOverrides?.alignment ?? 'left';
  const bg = section.styleOverrides?.backgroundColor ?? t.primary;
  const textColor = section.styleOverrides?.textColor ?? '#FFFFFF';
  const pad = section.styleOverrides?.paddingTop ?? 20;

  return `
    <div class="block-header" style="background:${bg};color:${textColor};padding:${pad}px ${section.styleOverrides?.paddingHorizontal ?? 24}px;border-radius:${section.styleOverrides?.borderRadius ?? 6}px;text-align:${align};">
      <h2 style="font-family:'${t.headingFont}',serif;font-size:${section.styleOverrides?.titleSize ?? 22}px;font-weight:700;margin:0;color:${textColor};">${escapeHtml(title)}</h2>
      ${subtitle ? `<p style="font-size:${section.styleOverrides?.bodySize ?? 13}px;margin:6px 0 0;opacity:0.85;color:${textColor};">${escapeHtml(subtitle)}</p>` : ''}
    </div>`;
};

const renderSection = (
  section: TemplateSection,
  t: ResolvedTheme,
  businessName: string
): string => {
  let body = '';
  switch (section.type) {
    case 'header':
      body = renderHeaderBlock(section, t);
      break;
    case 'info-card':
      body = renderInfoCard(section);
      break;
    case 'table':
      body = renderTable(section, t);
      break;
    case 'terms-list':
      body = renderTermsList(section);
      break;
    case 'text-block':
      body = renderTextBlock(section);
      break;
    case 'signature-row':
      body = renderSignatureRow(businessName);
      break;
    case 'checklist':
      body = renderChecklist(section);
      break;
    case 'image-block':
      body = renderImageBlock(section);
      break;
    case 'divider':
      body = renderDivider(section);
      break;
    case 'spacer':
      body = renderSpacer(section);
      break;
    case 'page-break':
      return renderPageBreak();
    case 'footer':
      return '';
    default:
      body = '';
  }

  if (!body) {
    return '';
  }

  const overrides = section.styleOverrides;
  const inlineVars = overrides ? buildBlockInlineVars(overrides) : '';
  const breakClass = section.type === 'table' ? ' allow-break' : '';
  return `
  <section class="doc-section${breakClass}"${inlineVars ? ` style="${inlineVars}"` : ''}>
    ${renderSectionTitle(section.title, t)}
    ${body}
  </section>`;
};

// ── Header & Footer ───────────────────────────

const isValidImageUri = (uri: string | undefined): uri is string =>
  !!uri && uri.trim().length > 0 && (uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('http'));

const renderLogoImg = (logoUri: string): string =>
  `<div class="logo-image-wrap"><img src="${escapeHtml(logoUri)}" class="logo-image" alt="Logo" /></div>`;

const renderHeaderMark = (t: ResolvedTheme, businessName: string, logoUri?: string, layout?: string): string => {
  const resolvedLayout = layout ?? t.headerStyle;
  const hasLogo = isValidImageUri(logoUri);

  // Banner handles the logo inline inside the colour band — nothing to render here.
  if (resolvedLayout === 'banner') return '';

  // If the business has a real logo, always prefer it over any text/monogram mark.
  if (hasLogo) return renderLogoImg(logoUri);

  switch (resolvedLayout) {
    case 'monogram':
    case 'left-aligned':
    case 'logo':
    case 'centered':
    default:
      return `<div class="monogram">${escapeHtml(initialsOf(businessName))}</div>`;
    case 'minimal':
      return `<div class="minimal-mark">${escapeHtml(businessName)}</div>`;
  }
};

const extractHeaderData = (sections: TemplateSection[]): { tagline: string; logoUri: string; layout: string | undefined; vis: HeaderVisibility } => {
  let tagline = '';
  let logoUri = '';
  let layout: string | undefined;
  const vis: HeaderVisibility = { showOwner: true, showAddress: true, showContact: true, showGst: true };
  for (const s of sections) {
    if (s.type !== 'header' || !s.visible) continue;
    layout = (s.typeOptions?.headerLayout as string) ?? undefined;
    const opts = s.typeOptions as Record<string, unknown> | undefined;
    if (opts) {
      if (opts.showOwner === false) vis.showOwner = false;
      if (opts.showAddress === false) vis.showAddress = false;
      if (opts.showContact === false) vis.showContact = false;
      if (opts.showGst === false) vis.showGst = false;
    }
    for (const f of s.fields) {
      const lower = f.label.toLowerCase();
      if (lower === 'tagline' || lower === 'subtitle' || lower === 'subheading') {
        tagline = f.value?.trim() ?? '';
      }
      if (lower === 'logo' || lower === 'logo image') {
        logoUri = f.value?.trim() ?? '';
      }
    }
  }
  return { tagline, logoUri, layout, vis };
};

const buildBusinessInfoBlock = (biz: BusinessInfo, tagline: string, isLeftAligned: boolean, vis: HeaderVisibility): string => {
  const businessName = biz.name ?? 'Your Business';
  const contactParts = [biz.phone, biz.email].filter((p): p is string => !!p && p.trim() !== '');
  const contactLine = vis.showContact ? contactParts.map(escapeHtml).join(' · ') : '';
  const addressParts = [biz.address, biz.city].filter((p): p is string => !!p && p.trim() !== '');
  const addressLine = vis.showAddress ? addressParts.map(escapeHtml).join(', ') : '';

  const taglinePart = tagline ? `<div class="tagline">${escapeHtml(tagline)}</div>` : '';
  const ownerPart = vis.showOwner && biz.ownerName ? `<div class="owner-line">${escapeHtml(biz.ownerName)}</div>` : '';
  const addressPart = addressLine ? `<div class="address-line">${addressLine}</div>` : '';
  const contactPart = contactLine ? `<div class="contact-line">${contactLine}</div>` : '';
  const gstPart = vis.showGst && biz.gstNo ? `<div class="gst-line">GSTIN: ${escapeHtml(biz.gstNo)}</div>` : '';

  if (isLeftAligned) {
    return `<div class="header-left-info">
      <div class="business-name">${escapeHtml(businessName)}</div>
      ${taglinePart}${ownerPart}${addressPart}${contactPart}${gstPart}
    </div>`;
  }

  return `<div class="business-name">${escapeHtml(businessName)}</div>
    ${taglinePart}${ownerPart}${addressPart}${contactPart}${gstPart}`;
};

const renderHeader = (
  doc: RenderableDocument,
  t: ResolvedTheme,
  biz: BusinessInfo
): string => {
  const businessName = biz.name ?? 'Your Business';
  const contactParts = [biz.phone, biz.email].filter(
    (p): p is string => !!p && p.trim() !== ''
  );
  const contactLine = contactParts.map(escapeHtml).join(' · ');

  const headerData = extractHeaderData(doc.sections);
  const logoUri = biz.logoUri || headerData.logoUri;
  const tagline = headerData.tagline;
  const layout = headerData.layout;
  const vis = headerData.vis;
  const isBanner = layout === 'banner';
  const isLeftAligned = layout === 'left-aligned';

  const metaParts: string[] = [];
  if (doc.docNumber) {
    metaParts.push(`#${escapeHtml(doc.docNumber)}`);
  }
  if (doc.clientName) {
    metaParts.push(`For ${escapeHtml(doc.clientName)}`);
  }
  metaParts.push(formatDate(new Date().toISOString()));

  if (isBanner) {
    const addressParts = [biz.address, biz.city].filter((p): p is string => !!p && p.trim() !== '');
    const addressLine = addressParts.map(escapeHtml).join(', ');
    return `
  <header class="doc-header doc-header--banner">
    <div class="banner-bg">
      ${isValidImageUri(logoUri) ? `<img src="${escapeHtml(logoUri)}" class="banner-logo" alt="Logo" />` : ''}
      <div class="business-name banner-name">${escapeHtml(businessName)}</div>
      ${tagline ? `<div class="tagline banner-tagline">${escapeHtml(tagline)}</div>` : ''}
      ${vis.showOwner && biz.ownerName ? `<div class="banner-tagline">${escapeHtml(biz.ownerName)}</div>` : ''}
      ${vis.showAddress && addressLine ? `<div class="banner-contact">${addressLine}</div>` : ''}
      ${vis.showContact && contactLine ? `<div class="contact-line banner-contact">${contactLine}</div>` : ''}
      ${vis.showGst && biz.gstNo ? `<div class="banner-contact">GSTIN: ${escapeHtml(biz.gstNo)}</div>` : ''}
    </div>
    <div class="doc-title-wrap">
      <h1 class="doc-title">${escapeHtml(doc.templateName ?? 'Document')}</h1>
      <div class="doc-meta">${metaParts.join('<span class="meta-dot"> · </span>')}</div>
    </div>
  </header>`;
  }

  // Date shown as a small badge in the top-right corner — doesn't change the
  // centred alignment of the business identity block.
  const dateHtml = `<div class="header-date">${metaParts.join('<span class="meta-dot"> · </span>')}</div>`;

  if (isLeftAligned) {
    return `
  <header class="doc-header doc-header--left">
    <div class="header-left-row">
      ${renderHeaderMark(t, businessName, logoUri, layout)}
      ${buildBusinessInfoBlock(biz, tagline, true, vis)}
    </div>
    ${dateHtml}
  </header>`;
  }

  return `
  <header class="doc-header">
    ${dateHtml}
    ${renderHeaderMark(t, businessName, logoUri, layout)}
    ${buildBusinessInfoBlock(biz, tagline, false, vis)}
  </header>`;
};

const extractFooterData = (sections: TemplateSection[]): { blessingLine: string; footerNote: string } => {
  let blessingLine = '';
  let footerNote = '';
  for (const s of sections) {
    if (s.type !== 'footer' || !s.visible) continue;
    for (const f of s.fields) {
      const lower = f.label.toLowerCase();
      if (lower === 'blessing line' || lower === 'message' || lower === 'closing') {
        blessingLine = f.value?.trim() ?? '';
      }
      if (lower === 'footer note' || lower === 'note' || lower === 'secondary') {
        footerNote = f.value?.trim() ?? '';
      }
    }
  }
  return { blessingLine, footerNote };
};

const renderFooter = (t: ResolvedTheme, sections: TemplateSection[]): string => {
  const footerData = extractFooterData(sections);
  const line = footerData.blessingLine || t.blessingLine || t.footerText;
  const note = footerData.footerNote;

  if (!line) {
    return `
  <footer class="doc-footer">
    <span class="motif">${escapeHtml(t.motif)}</span>
  </footer>`;
  }
  return `
  <footer class="doc-footer">
    <div class="footer-divider"></div>
    <span class="motif">${escapeHtml(t.motif)}</span>
    <span class="footer-text">${escapeHtml(line)}</span>
    <span class="motif">${escapeHtml(t.motif)}</span>
    ${note ? `<div class="footer-note">${escapeHtml(note)}</div>` : ''}
  </footer>`;
};

// ── Styles ────────────────────────────────────

const buildBorderCss = (t: ResolvedTheme): string => {
  switch (t.borderStyle) {
    case 'royal':
      return `
      .page-frame {
        --frame-pad-h: 32px;
        border: 3px solid var(--primary);
        outline: 1px solid var(--accent);
        outline-offset: -8px;
        box-shadow: inset 0 0 0 5px var(--bg-page), inset 0 0 0 6px var(--accent), 0 1px 4px rgba(0,0,0,0.12);
        padding: 36px 32px;
      }`;
    case 'line':
      return `
      .page-frame {
        --frame-pad-h: 32px;
        border: 1px solid var(--accent);
        padding: 32px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.12);
      }`;
    case 'double':
      return `
      .page-frame {
        --frame-pad-h: 32px;
        border: 3px double var(--primary);
        outline: 1px solid var(--primary);
        outline-offset: -8px;
        padding: 36px 32px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.12);
      }`;
    case 'thick':
      return `
      .page-frame {
        --frame-pad-h: 32px;
        border-left: 6px solid var(--primary);
        border-top: 6px solid var(--primary);
        border-right: 2px solid var(--accent);
        border-bottom: 2px solid var(--accent);
        padding: 32px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.18);
      }`;
    case 'none':
    default:
      return `
      .page-frame {
        --frame-pad-h: 32px;
        padding: 32px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.12);
      }`;
  }
};

const buildTableCss = (t: ResolvedTheme): string => {
  if (t.tableStyle === 'filled') {
    return `
      .doc-table thead th {
        background: var(--primary);
        color: #FFFFFF;
        border: none;
      }
      .doc-table tbody tr.zebra td { background: var(--bg-soft); }
      .doc-table tbody td { border-bottom: 1px solid var(--bg-soft); }`;
  }
  return `
      .doc-table thead th {
        color: var(--muted);
        border-bottom: 2px solid var(--primary);
      }
      .doc-table tbody td { border-bottom: 1px solid var(--bg-soft); }`;
};

const buildStyles = (t: ResolvedTheme): string => `
  :root {
    --primary: ${t.primary};
    --primary-deep: ${t.primaryDeep};
    --accent: ${t.accent};
    --bg-page: ${t.bgPage};
    --bg-soft: ${t.bgSoft};
    --ink: ${t.ink};
    --muted: ${t.muted};
  }

  @page { size: A4; margin: 0; }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  html, body {
    background: #E8EAED;
    color: var(--ink);
    font-family: '${t.bodyFont}', sans-serif;
    font-size: 13px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  body { overflow-x: hidden; }

  #page-scaler-wrap { overflow: hidden; }

  .page-frame {
    width: 794px;
    min-height: 1123px;
    background: var(--bg-page);
    border-radius: 4px;
    transform-origin: top left;
  }

  ${buildBorderCss(t)}

  /* ── Header ── */
  .doc-header { text-align: center; margin-bottom: 8px; position: relative; }
  .monogram {
    width: 56px; height: 56px;
    margin: 0 auto 10px;
    border: 2px solid var(--accent);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-family: '${t.headingFont}', serif;
    font-size: 22px; font-weight: 600;
    color: var(--primary);
  }
  .logo-mark {
    font-family: '${t.headingFont}', serif;
    font-size: 26px; font-weight: 700;
    color: var(--primary);
    letter-spacing: 1px;
    margin-bottom: 6px;
  }
  .minimal-mark {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: var(--muted);
    margin-bottom: 6px;
  }
  .business-name {
    font-family: '${t.headingFont}', serif;
    font-size: 24px; font-weight: 600;
    color: var(--primary);
  }
  .logo-image-wrap {
    margin: 0 auto 10px;
    text-align: center;
  }
  .logo-image {
    max-width: 120px;
    max-height: 64px;
    object-fit: contain;
    border-radius: 4px;
  }
  .tagline {
    font-size: 12px;
    font-style: italic;
    color: var(--muted);
    margin-top: 4px;
  }

  /* ── Banner layout ── */
  .doc-header--banner { text-align: center; }
  .banner-bg {
    background: var(--primary);
    color: #FFFFFF;
    padding: 24px 32px;
    border-radius: 6px;
    margin-bottom: 8px;
  }
  .banner-name { color: #FFFFFF !important; font-size: 26px; }
  .banner-tagline { color: rgba(255,255,255,0.8) !important; font-style: italic; font-size: 12px; margin-top: 4px; }
  .banner-contact { color: rgba(255,255,255,0.7) !important; font-size: 10px; margin-top: 6px; letter-spacing: 0.5px; }
  .banner-logo { max-width: 80px; max-height: 48px; object-fit: contain; margin: 0 auto 8px; display: block; border-radius: 4px; }

  /* ── Left-aligned layout ── */
  .doc-header--left { text-align: left; }
  .header-left-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 8px;
  }
  .header-left-row .monogram { margin: 0; }
  .header-left-row .logo-image-wrap { margin: 0; text-align: left; }
  .header-left-info { flex: 1; }
  .header-left-info .business-name { text-align: left; }
  .header-left-info .tagline { text-align: left; }
  .header-left-info .contact-line { text-align: left; }
  .doc-header--left .doc-title-wrap { text-align: center; }
  .owner-line {
    font-size: 12px;
    color: var(--muted);
    margin-top: 3px;
  }
  .address-line {
    font-size: 11px;
    color: var(--muted);
    margin-top: 3px;
    line-height: 1.4;
  }
  .gst-line {
    font-size: 10px;
    color: var(--muted);
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.3px;
  }
  .contact-line {
    font-size: 10px;
    color: var(--muted);
    margin-top: 4px;
    letter-spacing: 0.5px;
  }

  /* Date badge — absolute top-right, doesn't disturb the centred layout */
  .header-date {
    position: absolute;
    top: 0;
    right: 0;
    font-size: 10px;
    color: var(--muted);
    letter-spacing: 0.3px;
  }

  .doc-title-wrap {
    margin-top: 18px;
    padding-top: 14px;
    border-top: 1px solid var(--accent);
  }
  /* Standalone title block between header and sections */
  .doc-title-section {
    text-align: center;
    padding: 14px 0 10px;
    margin-bottom: 4px;
    border-bottom: 1px solid var(--accent);
  }
  .doc-title {
    font-family: '${t.headingFont}', serif;
    font-size: 18px; font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 3px;
    color: var(--ink);
  }
  .doc-meta {
    font-size: 11px;
    color: var(--muted);
    margin-top: 4px;
  }

  /* ── Sections ── */
  .doc-section { margin-top: 24px; }
  .section-title {
    font-family: '${t.headingFont}', serif;
    font-size: 16px; font-weight: 600;
    color: var(--primary);
    margin-bottom: 10px;
  }
  .section-title .motif {
    color: var(--accent);
    margin-right: 6px;
    font-size: 13px;
  }

  /* ── Info Card ── */
  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 24px;
    background: var(--bg-soft);
    border-radius: 6px;
    padding: 14px 16px;
  }
  .info-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--muted);
    margin-bottom: 2px;
  }
  .info-value {
    font-size: 14px;
    color: var(--ink);
    font-weight: 500;
  }

  /* ── Table ── */
  .doc-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  .doc-table th, .doc-table td {
    padding: 8px 10px;
    text-align: left;
  }
  .doc-table .th-num, .doc-table .td-num { text-align: right; }
  .doc-table thead th {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1px;
    font-weight: 600;
  }
  .doc-table .td-amount { font-weight: 600; }
  ${buildTableCss(t)}

  .totals {
    margin-top: 12px;
    margin-left: auto;
    width: 55%;
  }
  .total-row {
    display: flex;
    justify-content: space-between;
    padding: 4px 10px;
    font-size: 12px;
    color: var(--ink);
  }
  .total-row .total-label { color: var(--muted); }
  .total-row.grand {
    margin-top: 4px;
    padding-top: 8px;
    border-top: 2px solid var(--accent);
    font-size: 15px;
    font-weight: 700;
    color: var(--primary);
  }
  .total-row.grand .total-label {
    color: var(--primary);
    font-weight: 700;
  }

  /* ── Terms ── */
  .terms-list {
    padding-left: 18px;
    font-size: 12px;
    color: var(--muted);
    line-height: 1.6;
  }
  .terms-list li { margin-bottom: 4px; }

  /* ── Text Block ── */
  .text-block {
    font-size: 13px;
    line-height: 1.6;
    color: var(--ink);
    margin-bottom: 8px;
  }

  /* ── Signature Row ── */
  .signature-row {
    display: flex;
    justify-content: space-between;
    gap: 40px;
    margin-top: 40px;
  }
  .signature-cell { width: 140px; text-align: center; }
  .signature-line {
    border-top: 1px solid var(--ink);
    margin-bottom: 6px;
  }
  .signature-label {
    font-size: 11px;
    color: var(--muted);
  }

  /* ── Checklist ── */
  .checklist { list-style: none; font-size: 13px; line-height: 1.8; }
  .check-item { color: var(--ink); }
  .check-box { color: var(--muted); margin-right: 8px; font-size: 15px; }

  /* ── Header Block ── */
  .block-header { margin: 0; }
  .block-header h2 { line-height: 1.3; }
  .block-header p { line-height: 1.4; }

  /* ── Image Block ── */
  .image-block { text-align: center; }
  .block-image { max-width: 100%; height: auto; border-radius: 4px; }
  .image-caption { font-size: 11px; color: var(--muted); margin-top: 6px; }
  .image-placeholder {
    height: 80px; display: flex; align-items: center; justify-content: center;
    background: var(--bg-soft); border-radius: 6px; color: var(--muted); font-size: 12px;
  }

  /* ── Divider ── */
  .doc-divider { margin: 0; }

  /* ── Spacer ── */
  .doc-spacer { }

  /* ── Page Break (screen preview) ── */
  .doc-page-break {
    height: 0;
    border: none;
    margin: 0;
  }

  /* ── Visual page gap (injected by JS) ── */
  .page-gap {
    height: 28px;
    background: #E8EAED;
    margin-left: calc(-1 * var(--frame-pad-h, 32px));
    margin-right: calc(-1 * var(--frame-pad-h, 32px));
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: inset 0 8px 6px -6px rgba(0,0,0,0.1), inset 0 -8px 6px -6px rgba(0,0,0,0.1);
  }
  .page-gap-label {
    font-size: 8px;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: #999;
    font-family: sans-serif;
  }
  .page-fill {
    flex-shrink: 0;
  }

  /* ── Repeat header/footer (screen preview) ── */
  .repeat-header-clone, .repeat-footer-clone {
    opacity: 0.7;
  }
  .repeat-header-clone {
    border-bottom: 1px dashed var(--accent);
    padding-bottom: 10px;
    margin-bottom: 8px;
  }
  .repeat-footer-clone {
    border-top: 1px dashed var(--accent);
    padding-top: 10px;
    margin-top: 8px;
  }

  /* ── Block-level overrides ── */
  .doc-section {
    background: var(--block-bg, transparent);
    color: var(--block-text, inherit);
    border-radius: var(--block-radius, 0);
    border: var(--block-border-width, 0) solid var(--block-border-color, transparent);
    padding-top: var(--block-pad-top, 0);
    padding-bottom: var(--block-pad-bottom, 0);
    padding-left: var(--block-pad-h, 0);
    padding-right: var(--block-pad-h, 0);
    text-align: var(--block-align, left);
  }
  .doc-section .section-title { font-size: var(--block-title-size, 16px); }

  /* ── Footer ── */
  .doc-footer {
    margin-top: 40px;
    text-align: center;
    font-size: 11px;
    color: var(--muted);
  }
  .doc-footer .motif { color: var(--accent); margin: 0 8px; }
  .footer-divider {
    border: none;
    border-top: 1px solid var(--accent);
    margin-bottom: 12px;
    opacity: 0.4;
  }
  .footer-note {
    font-size: 10px;
    color: var(--muted);
    margin-top: 6px;
    opacity: 0.8;
  }

  /* ── Page Break Control ── */
  .doc-section { page-break-inside: avoid; }
  .doc-section.allow-break { page-break-inside: auto; }
  .doc-section.allow-break .doc-table tr { page-break-inside: avoid; }
  .doc-table tr { page-break-inside: avoid; }
  .info-grid { page-break-inside: avoid; }
  .signature-row { page-break-inside: avoid; }
  .totals { page-break-inside: avoid; }
  .doc-footer { page-break-inside: avoid; }
  .doc-page-break { page-break-after: always; }

  /* ── Print / PDF export ── */
  @media print {
    html, body { background: white; }
    body { overflow: visible; }
    #page-scaler-wrap { width: auto !important; height: auto !important; margin: 0 !important; overflow: visible !important; }
    .page-frame {
      width: 100% !important;
      min-height: auto;
      border-radius: 0;
      box-shadow: none !important;
      transform: none !important;
    }
    .page-gap { display: none !important; }
    .repeat-header-clone, .repeat-footer-clone { display: none !important; }
    .doc-header.print-repeat { position: running(docHeader); }
    .doc-footer.print-repeat { position: running(docFooter); }
  }
`;

// ── Public API ────────────────────────────────

/**
 * Render a document/template into a self-contained,
 * A4-styled, themed HTML string.
 */
export function renderDocumentHtml(
  doc: RenderableDocument,
  businessInfo?: BusinessInfo,
  options?: { forPrint?: boolean; forMiniPreview?: boolean }
): string {
  const forPrint = options?.forPrint === true;
  const forMiniPreview = options?.forMiniPreview === true;
  const t = resolveTheme(doc.theme);
  const biz = businessInfo ?? {};
  const businessName = biz.name ?? 'Your Business';
  const repeatH = doc.theme.repeatHeader === true;
  const repeatF = doc.theme.repeatFooter === true;

  const fontsParam = [t.headingFont, t.bodyFont]
    .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600;700`)
    .join('&');

  const sectionsHtml = sortedVisibleSections(doc.sections)
    .filter((s) => s.type !== 'header' && s.type !== 'footer')
    .map((s) => renderSection(s, t, businessName))
    .join('\n');

  const headerHtml = renderHeader(doc, t, biz);
  const titleBlockHtml = doc.templateName
    ? `<div class="doc-title-section"><h1 class="doc-title">${escapeHtml(doc.templateName)}</h1></div>`
    : '';
  const footerHtml = renderFooter(t, doc.sections);
  const headerClass = repeatH ? ' print-repeat' : '';
  const footerClass = repeatF ? ' print-repeat' : '';
  const taggedHeader = headerClass
    ? headerHtml.replace(/(<header class="doc-header)/, `$1${headerClass}`)
    : headerHtml;
  const taggedFooter = footerClass
    ? footerHtml.replace('<footer class="doc-footer">', `<footer class="doc-footer${footerClass}">`)
    : footerHtml;

  const miniPreviewOverrides = forMiniPreview
    ? `html, body { overflow: hidden; }`
    : '';

  const printOverrides = forPrint
    ? `
    html, body {
      width: 100%;
      background: white !important;
      overflow: visible;
      margin: 0;
      padding: 0;
    }
    #page-scaler-wrap {
      width: 100% !important;
      height: auto !important;
      margin: 0 !important;
      overflow: visible !important;
    }
    .page-frame {
      width: 100% !important;
      min-height: 100vh;
      border-radius: 0 !important;
      box-shadow: none !important;
      transform: none !important;
    }
    `
    : '';

  const paginatorScript = forPrint
    ? ''
    : forMiniPreview
    ? `<script>
(function(){
  function fit(){
    var f=document.querySelector('.page-frame');
    var w=document.getElementById('page-scaler-wrap');
    if(!f||!w)return;
    var vw=document.documentElement.clientWidth;
    var s=(vw-16)/794;
    if(s>1)s=1;
    f.style.transform='scale('+s+')';
    w.style.width=Math.ceil(794*s)+'px';
    w.style.height=Math.ceil(1123*s)+'px';
    w.style.margin='8px auto 0';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fit);
  else fit();
  window.addEventListener('load',fit);
})();
</script>`
    : `<script>
  (function(){
    var PAGE_H=1123;
    var GAP_H=28;
    var rH=${repeatH ? 'true' : 'false'};
    var rF=${repeatF ? 'true' : 'false'};

    function mk(tag,cls){var e=document.createElement(tag);e.className=cls;return e;}

    function paginate(){
      var frame=document.querySelector('.page-frame');
      if(!frame)return;
      frame.querySelectorAll('.page-gap,.page-fill,.repeat-header-clone,.repeat-footer-clone').forEach(function(e){e.remove();});
      frame.style.minHeight='';

      var cs=getComputedStyle(frame);
      var padV=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0)
             +(parseFloat(cs.borderTopWidth)||0)+(parseFloat(cs.borderBottomWidth)||0);
      var innerH=PAGE_H-padV;

      var hdr=frame.querySelector('.doc-header');
      var ftr=frame.querySelector('.doc-footer:not(.repeat-footer-clone)');
      var hdrH=hdr?hdr.offsetHeight+24:0;
      var ftrH=ftr?ftr.offsetHeight+24:0;
      var rHdrH=rH?hdrH:0;
      var rFtrH=rF?ftrH:0;

      var els=Array.from(frame.querySelectorAll('.doc-section,.doc-page-break'));
      var y=hdrH;
      var page=1;
      var cap=innerH-rFtrH;

      for(var i=0;i<els.length;i++){
        var el=els[i];
        var isPB=el.classList.contains('doc-page-break');
        var elH=isPB?0:el.offsetHeight+24;

        var shouldBreak=isPB||(elH>0&&y+elH>cap&&y>hdrH);
        if(!shouldBreak){y+=elH;continue;}

        var fill=mk('div','page-fill');
        var remain=cap-y;
        if(remain>0)fill.style.height=remain+'px';
        frame.insertBefore(fill,el);

        if(rF&&ftr){
          var fc=ftr.cloneNode(true);
          fc.className='doc-footer repeat-footer-clone';
          frame.insertBefore(fc,el);
        }

        var gap=mk('div','page-gap');
        gap.innerHTML='<span class="page-gap-label">Page '+(++page)+'</span>';
        frame.insertBefore(gap,el);

        if(rH&&hdr){
          var hc=hdr.cloneNode(true);
          hc.className=hdr.className+' repeat-header-clone';
          frame.insertBefore(hc,el);
        }

        y=rHdrH;
        cap=innerH-rHdrH-rFtrH;
      }

      var lastFill=mk('div','page-fill');
      var lastRemain=cap-y;
      if(lastRemain>0){
        lastFill.style.height=lastRemain+'px';
        if(ftr)frame.insertBefore(lastFill,ftr);
        else frame.appendChild(lastFill);
      }
    }

    function fit(){
      var f=document.querySelector('.page-frame');
      var w=document.getElementById('page-scaler-wrap');
      if(!f||!w)return;
      paginate();
      var vw=document.documentElement.clientWidth;
      var s=(vw-24)/794;
      if(s>1)s=1;
      f.style.transform='scale('+s+')';
      w.style.width=Math.ceil(794*s)+'px';
      w.style.height=Math.ceil(f.scrollHeight*s)+'px';
      w.style.margin='12px auto';
    }

    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fit);
    else fit();
    window.addEventListener('load',fit);
    window.addEventListener('resize',fit);
  })();
  </script>`;

  const viewportContent = 'width=device-width, initial-scale=1.0';

  const fontsLink = forMiniPreview
    ? ''
    : `<link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?${fontsParam}&display=swap" rel="stylesheet" />`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="${viewportContent}" />
  <title>${escapeHtml(doc.templateName ?? 'Document')}</title>
  ${fontsLink}
  <style>${buildStyles(t)}${printOverrides}${miniPreviewOverrides}</style>
</head>
<body>
  <div id="page-scaler-wrap">
    <div class="page-frame">
      ${taggedHeader}
      ${titleBlockHtml}
      ${sectionsHtml}
      ${taggedFooter}
    </div>
  </div>
  ${paginatorScript}
</body>
</html>`;
}
