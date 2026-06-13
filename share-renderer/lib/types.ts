export type BorderStyle = "royal" | "line" | "none";
export type HeaderStyle = "monogram" | "logo" | "minimal";
export type TableStyle = "filled" | "lined";
export type FieldType = "text" | "date" | "money" | "phone" | "email" | "multiline" | "choice" | "number";
export type SectionBlockType = "info-card" | "table" | "terms-list" | "text-block" | "signature-row" | "checklist";

export interface ThemeConfig {
  presetId: string;
  overrides?: {
    primary?: string;
    accent?: string;
    background?: string;
    headingFont?: string;
    bodyFont?: string;
    borderStyle?: BorderStyle;
    headerStyle?: HeaderStyle;
    footerText?: string;
    blessingLine?: string;
  };
}

export interface ThemeTokens {
  primary: string;
  primaryDeep: string;
  accent: string;
  bgPage: string;
  bgSoft: string;
  ink: string;
  muted: string;
  headingFont: string;
  bodyFont: string;
  borderStyle: BorderStyle;
  headerStyle: HeaderStyle;
  tableStyle: TableStyle;
  motif: string;
}

export interface TemplateField {
  id: string;
  label: string;
  type: FieldType;
  value: string;
  required: boolean;
  options: string[];
  order: number;
}

export interface TemplateSection {
  id: string;
  title: string;
  type: SectionBlockType;
  fields?: TemplateField[];
  // seed data tables use rows/columns instead of fields
  rows?: Record<string, string>[];
  columns?: { id: string; label: string; type: string; width?: string }[];
  terms?: { title: string; body: string }[];
  visible: boolean;
  removable: boolean;
  order: number;
}

export interface ShareLinkRow {
  id: string;
  tenant_id: string;
  document_id: string;
  token: string;
  expires_at: string | null;
  password_hash: string | null;
  view_count: number;
  created_at: string;
}

export interface DocumentRow {
  id: string;
  tenant_id: string;
  template_name: string;
  doc_type: string;
  doc_number: string | null;
  client_name: string | null;
  status: string;
  theme_json: ThemeConfig;
  sections_json: TemplateSection[];
  created_at: string;
  updated_at: string;
}

export interface TenantRow {
  id: string;
  name: string;
  owner_name: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  logo_url: string | null;
}
