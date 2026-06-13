import type { ThemeConfig, ThemeTokens, TemplateField, TemplateSection } from "./types";
import { getPresetTokens } from "./presets";

interface ResolvedTheme extends ThemeTokens {
  footerText: string;
  blessingLine: string;
}

interface TableRow {
  description: string;
  qty: number;
  rate: number;
}

interface BusinessInfo {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
}

interface RenderInput {
  templateName: string;
  docNumber: string | null;
  clientName: string | null;
  sections: TemplateSection[];
  theme: ThemeConfig;
  business: BusinessInfo;
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatINR = (n: number): string => {
  if (!Number.isFinite(n)) return "₹0";
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const formatDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};

const initialsOf = (name: string): string =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("") || "D";

const resolveTheme = (config: ThemeConfig): ResolvedTheme => {
  const base = getPresetTokens(config.presetId);
  const o = config.overrides ?? {};
  return {
    ...base,
    primary: o.primary ?? base.primary,
    accent: o.accent ?? base.accent,
    bgPage: o.background ?? base.bgPage,
    headingFont: o.headingFont ?? base.headingFont,
    bodyFont: o.bodyFont ?? base.bodyFont,
    borderStyle: o.borderStyle ?? base.borderStyle,
    headerStyle: o.headerStyle ?? base.headerStyle,
    footerText: o.footerText ?? "",
    blessingLine: o.blessingLine ?? "",
  };
};

const sortedVisible = (sections: TemplateSection[]): TemplateSection[] =>
  sections.filter((s) => s.visible !== false).slice().sort((a, b) => a.order - b.order);

const sortedFields = (fields: TemplateField[] | undefined): TemplateField[] =>
  (fields ?? []).slice().sort((a, b) => a.order - b.order);

const parseTableRow = (value: string): TableRow | null => {
  try {
    const parsed = JSON.parse(value) as Record<string, unknown>;
    if (typeof parsed.description !== "string") return null;
    const qty = Number(parsed.qty);
    const rate = Number(parsed.rate);
    if (!Number.isFinite(qty) || !Number.isFinite(rate)) return null;
    return { description: parsed.description, qty, rate };
  } catch {
    return null;
  }
};

const renderInfoCard = (section: TemplateSection): string => {
  const cells = sortedFields(section.fields)
    .filter((f) => f.value.trim() !== "")
    .map((f) => `<div class="info-cell"><div class="info-label">${escapeHtml(f.label)}</div><div class="info-value">${escapeHtml(f.value)}</div></div>`)
    .join("");
  return cells ? `<div class="info-grid">${cells}</div>` : "";
};

const renderTable = (section: TemplateSection, t: ResolvedTheme): string => {
  // Seed format: section.rows[] + section.columns[]
  if (section.rows && section.columns && section.rows.length > 0) {
    const cols = section.columns;
    const headerCells = cols.map((c) => `<th class="${c.type === "money" || c.type === "number" ? "th-num" : "th-desc"}">${escapeHtml(c.label)}</th>`).join("");
    const bodyRows = section.rows.map((row, i) => {
      const zebra = t.tableStyle === "filled" && i % 2 === 1 ? ' class="zebra"' : "";
      const cells = cols.map((c) => {
        const val = row[c.id] ?? "";
        const isNum = c.type === "money" || c.type === "number";
        const display = c.type === "money" && val ? formatINR(Number(val)) : escapeHtml(val);
        return `<td class="${isNum ? "td-num" : "td-desc"}">${display}</td>`;
      }).join("");
      return `<tr${zebra}>${cells}</tr>`;
    }).join("");
    return `<table class="doc-table"><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>`;
  }

  // App format: section.fields[] with JSON-encoded rows
  const rows = sortedFields(section.fields).map((f) => parseTableRow(f.value)).filter((r): r is TableRow => r !== null);
  if (rows.length === 0) return "";

  const bodyRows = rows.map((r, i) => {
    const amount = r.qty * r.rate;
    const zebra = t.tableStyle === "filled" && i % 2 === 1 ? ' class="zebra"' : "";
    return `<tr${zebra}><td class="td-desc">${escapeHtml(r.description)}</td><td class="td-num">${r.qty}</td><td class="td-num">${formatINR(r.rate)}</td><td class="td-num td-amount">${formatINR(amount)}</td></tr>`;
  }).join("");

  const subtotal = rows.reduce((sum, r) => sum + r.qty * r.rate, 0);
  const gst = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gst;

  return `
    <table class="doc-table">
      <thead><tr><th class="th-desc">Description</th><th class="th-num">Qty</th><th class="th-num">Rate</th><th class="th-num">Amount</th></tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>
    <div class="totals">
      <div class="total-row"><span class="total-label">Subtotal</span><span class="total-value">${formatINR(subtotal)}</span></div>
      <div class="total-row"><span class="total-label">GST 18%</span><span class="total-value">${formatINR(gst)}</span></div>
      <div class="total-row grand"><span class="total-label">Grand Total</span><span class="total-value">${formatINR(grandTotal)}</span></div>
    </div>`;
};

const renderTermsList = (section: TemplateSection): string => {
  // Seed format: section.terms[] with { title, body }
  if (section.terms && section.terms.length > 0) {
    const items = section.terms.map((t) => `<li><strong>${escapeHtml(t.title)}:</strong> ${escapeHtml(t.body)}</li>`).join("");
    return `<ol class="terms-list">${items}</ol>`;
  }
  // App format: section.fields[]
  const items = sortedFields(section.fields).filter((f) => f.value.trim() !== "").map((f) => `<li>${escapeHtml(f.value)}</li>`).join("");
  return items ? `<ol class="terms-list">${items}</ol>` : "";
};

const renderTextBlock = (section: TemplateSection): string =>
  sortedFields(section.fields).filter((f) => f.value.trim() !== "").map((f) => `<p class="text-block">${escapeHtml(f.value)}</p>`).join("");

const renderSignatureRow = (businessName: string): string => `
  <div class="signature-row">
    <div class="signature-cell"><div class="signature-line"></div><div class="signature-label">Client Signature</div></div>
    <div class="signature-cell"><div class="signature-line"></div><div class="signature-label">${escapeHtml(businessName)}</div></div>
  </div>`;

const renderChecklist = (section: TemplateSection): string => {
  const items = sortedFields(section.fields).filter((f) => f.value.trim() !== "").map((f) => `<li class="check-item"><span class="check-box">☐</span>${escapeHtml(f.value)}</li>`).join("");
  return items ? `<ul class="checklist">${items}</ul>` : "";
};

const renderSection = (section: TemplateSection, t: ResolvedTheme, businessName: string): string => {
  let body = "";
  switch (section.type) {
    case "info-card": body = renderInfoCard(section); break;
    case "table": body = renderTable(section, t); break;
    case "terms-list": body = renderTermsList(section); break;
    case "text-block": body = renderTextBlock(section); break;
    case "signature-row": body = renderSignatureRow(businessName); break;
    case "checklist": body = renderChecklist(section); break;
  }
  if (!body) return "";

  const titleHtml = section.title
    ? `<h3 class="section-title"><span class="motif">${escapeHtml(t.motif)}</span>${escapeHtml(section.title)}</h3>`
    : "";

  const breakClass = section.type === "table" ? " allow-break" : "";
  return `<section class="doc-section${breakClass}">${titleHtml}${body}</section>`;
};

const renderHeaderMark = (t: ResolvedTheme, businessName: string): string => {
  switch (t.headerStyle) {
    case "monogram": return `<div class="monogram">${escapeHtml(initialsOf(businessName))}</div>`;
    case "logo": return `<div class="logo-mark">${escapeHtml(businessName)}</div>`;
    default: return `<div class="minimal-mark">${escapeHtml(businessName)}</div>`;
  }
};

const buildBorderCss = (t: ResolvedTheme): string => {
  switch (t.borderStyle) {
    case "royal": return `.page-frame{border:3px solid var(--primary);outline:1px solid var(--accent);outline-offset:-8px;box-shadow:inset 0 0 0 5px var(--bg-page),inset 0 0 0 6px var(--accent);padding:36px 32px;}`;
    case "line": return `.page-frame{border:1px solid var(--accent);padding:32px;}`;
    default: return `.page-frame{padding:32px;}`;
  }
};

const buildTableCss = (t: ResolvedTheme): string => {
  if (t.tableStyle === "filled") {
    return `.doc-table thead th{background:var(--primary);color:#fff;border:none;}.doc-table tbody tr.zebra td{background:var(--bg-soft);}.doc-table tbody td{border-bottom:1px solid var(--bg-soft);}`;
  }
  return `.doc-table thead th{color:var(--muted);border-bottom:2px solid var(--primary);}.doc-table tbody td{border-bottom:1px solid var(--bg-soft);}`;
};

export function renderDocumentHtml(input: RenderInput): string {
  const t = resolveTheme(input.theme);
  const businessName = input.business.name ?? "Business";
  const contactParts = [input.business.phone, input.business.email, input.business.city].filter((p): p is string => !!p && p.trim() !== "");
  const contactLine = contactParts.map(escapeHtml).join(" &middot; ");

  const metaParts: string[] = [];
  if (input.docNumber) metaParts.push(`#${escapeHtml(input.docNumber)}`);
  if (input.clientName) metaParts.push(`For ${escapeHtml(input.clientName)}`);
  metaParts.push(formatDate(new Date().toISOString()));

  const sectionsHtml = sortedVisible(input.sections).map((s) => renderSection(s, t, businessName)).join("\n");

  const footerLine = t.blessingLine || t.footerText;
  const footerHtml = footerLine
    ? `<footer class="doc-footer"><span class="motif">${escapeHtml(t.motif)}</span><span class="footer-text">${escapeHtml(footerLine)}</span><span class="motif">${escapeHtml(t.motif)}</span></footer>`
    : `<footer class="doc-footer"><span class="motif">${escapeHtml(t.motif)}</span></footer>`;

  const fontsParam = [t.headingFont, t.bodyFont]
    .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;500;600;700`)
    .join("&");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>${escapeHtml(input.templateName)} — ${escapeHtml(businessName)}</title>
  <meta property="og:title" content="${escapeHtml(input.templateName)} from ${escapeHtml(businessName)}"/>
  <meta property="og:description" content="${input.docNumber ? `Document ${escapeHtml(input.docNumber)}` : "Shared document"} — view online"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?${fontsParam}&display=swap" rel="stylesheet"/>
  <style>
    :root{--primary:${t.primary};--primary-deep:${t.primaryDeep};--accent:${t.accent};--bg-page:${t.bgPage};--bg-soft:${t.bgSoft};--ink:${t.ink};--muted:${t.muted};}
    *{margin:0;padding:0;box-sizing:border-box;}
    html,body{background:#F0F0F0;color:var(--ink);font-family:'${t.bodyFont}',sans-serif;font-size:13px;}
    .page-wrapper{max-width:800px;margin:24px auto;background:var(--bg-page);box-shadow:0 2px 20px rgba(0,0,0,0.1);border-radius:4px;overflow:hidden;}
    .page-frame{min-height:auto;background:var(--bg-page);}
    ${buildBorderCss(t)}
    .doc-header{text-align:center;margin-bottom:8px;}
    .monogram{width:56px;height:56px;margin:0 auto 10px;border:2px solid var(--accent);border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'${t.headingFont}',serif;font-size:22px;font-weight:600;color:var(--primary);}
    .logo-mark{font-family:'${t.headingFont}',serif;font-size:26px;font-weight:700;color:var(--primary);letter-spacing:1px;margin-bottom:6px;}
    .minimal-mark{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:var(--muted);margin-bottom:6px;}
    .business-name{font-family:'${t.headingFont}',serif;font-size:24px;font-weight:600;color:var(--primary);}
    .contact-line{font-size:10px;color:var(--muted);margin-top:4px;letter-spacing:0.5px;}
    .doc-title-wrap{margin-top:18px;padding-top:14px;border-top:1px solid var(--accent);}
    .doc-title{font-family:'${t.headingFont}',serif;font-size:20px;font-weight:600;text-transform:uppercase;letter-spacing:3px;color:var(--ink);}
    .doc-meta{font-size:11px;color:var(--muted);margin-top:4px;}
    .doc-section{margin-top:24px;}
    .section-title{font-family:'${t.headingFont}',serif;font-size:16px;font-weight:600;color:var(--primary);margin-bottom:10px;}
    .section-title .motif{color:var(--accent);margin-right:6px;font-size:13px;}
    .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 24px;background:var(--bg-soft);border-radius:6px;padding:14px 16px;}
    .info-label{font-size:10px;text-transform:uppercase;letter-spacing:1px;color:var(--muted);margin-bottom:2px;}
    .info-value{font-size:14px;color:var(--ink);font-weight:500;}
    .doc-table{width:100%;border-collapse:collapse;font-size:12px;}
    .doc-table th,.doc-table td{padding:8px 10px;text-align:left;}
    .doc-table .th-num,.doc-table .td-num{text-align:right;}
    .doc-table thead th{font-size:10px;text-transform:uppercase;letter-spacing:1px;font-weight:600;}
    .doc-table .td-amount{font-weight:600;}
    ${buildTableCss(t)}
    .totals{margin-top:12px;margin-left:auto;width:55%;}
    .total-row{display:flex;justify-content:space-between;padding:4px 10px;font-size:12px;color:var(--ink);}
    .total-row .total-label{color:var(--muted);}
    .total-row.grand{margin-top:4px;padding-top:8px;border-top:2px solid var(--accent);font-size:15px;font-weight:700;color:var(--primary);}
    .total-row.grand .total-label{color:var(--primary);font-weight:700;}
    .terms-list{padding-left:18px;font-size:12px;color:var(--muted);line-height:1.6;}
    .terms-list li{margin-bottom:4px;}
    .text-block{font-size:13px;line-height:1.6;color:var(--ink);margin-bottom:8px;}
    .signature-row{display:flex;justify-content:space-between;gap:40px;margin-top:40px;}
    .signature-cell{width:140px;text-align:center;}
    .signature-line{border-top:1px solid var(--ink);margin-bottom:6px;}
    .signature-label{font-size:11px;color:var(--muted);}
    .checklist{list-style:none;font-size:13px;line-height:1.8;}
    .check-item{color:var(--ink);}
    .check-box{color:var(--muted);margin-right:8px;font-size:15px;}
    .doc-footer{margin-top:40px;text-align:center;font-size:11px;color:var(--muted);}
    .doc-footer .motif{color:var(--accent);margin:0 8px;}
    .powered-by{text-align:center;padding:16px;font-size:11px;color:#999;}
    .powered-by a{color:#003FD7;text-decoration:none;}
    .doc-section{page-break-inside:avoid;}
    .doc-section.allow-break{page-break-inside:auto;}
    .doc-section.allow-break .doc-table tr{page-break-inside:avoid;}
    .doc-table tr{page-break-inside:avoid;}
    .info-grid{page-break-inside:avoid;}
    .signature-row{page-break-inside:avoid;}
    .totals{page-break-inside:avoid;}
    .doc-footer{page-break-inside:avoid;}
    @media(max-width:640px){.page-wrapper{margin:0;border-radius:0;}.info-grid{grid-template-columns:1fr;}.totals{width:100%;}.signature-row{flex-direction:column;gap:24px;align-items:center;}}
    @media print{@page{size:A4;margin:12mm;}html,body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.page-wrapper{margin:0;box-shadow:none;border-radius:0;max-width:none;}.powered-by{display:none;}.print-bar{display:none;}}
  </style>
</head>
<body>
  <div class="page-wrapper">
    <div class="page-frame">
      <header class="doc-header">
        ${renderHeaderMark(t, businessName)}
        <div class="business-name">${escapeHtml(businessName)}</div>
        ${contactLine ? `<div class="contact-line">${contactLine}</div>` : ""}
        <div class="doc-title-wrap">
          <h1 class="doc-title">${escapeHtml(input.templateName)}</h1>
          <div class="doc-meta">${metaParts.join('<span class="meta-dot"> &middot; </span>')}</div>
        </div>
      </header>
      ${sectionsHtml}
      ${footerHtml}
    </div>
  </div>
  <div class="powered-by">Shared via <a href="https://docevo.app" target="_blank" rel="noopener">Docevo</a></div>
</body>
</html>`;
}
