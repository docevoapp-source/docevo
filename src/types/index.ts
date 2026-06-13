// ──────────────────────────────────────────────
// DocCraft — Type Definitions
// ──────────────────────────────────────────────

// ── Union Types ────────────────────────────────

export type DocumentStatus = 'draft' | 'final' | 'shared' | 'signed';

export type DocType =
  | 'quotation'
  | 'agreement'
  | 'invoice'
  | 'receipt'
  | 'checklist'
  | 'challan'
  | 'feedback'
  | 'custom';

export type SectionBlockType =
  | 'header'
  | 'info-card'
  | 'table'
  | 'terms-list'
  | 'text-block'
  | 'signature-row'
  | 'checklist'
  | 'image-block'
  | 'divider'
  | 'spacer'
  | 'page-break'
  | 'footer';

export type ComponentCategory = 'structure' | 'data' | 'content' | 'decoration' | 'media';

export type FieldType =
  | 'text'
  | 'date'
  | 'money'
  | 'phone'
  | 'email'
  | 'multiline'
  | 'choice'
  | 'number';

export type Plan = 'trial' | 'starter' | 'pro' | 'business';

export type BorderStyle = 'royal' | 'line' | 'double' | 'thick' | 'none';

export type HeaderStyle = 'monogram' | 'logo' | 'minimal';

export type TableStyle = 'filled' | 'lined';

export type TemplateSource = 'default-fork' | 'custom' | 'blank';

// ── Theme ──────────────────────────────────────

export interface ThemeConfig {
  presetId: string;
  repeatHeader?: boolean;
  repeatFooter?: boolean;
  overrides?: {
    primary?: string;
    accent?: string;
    background?: string;
    bgSoft?: string;
    headingFont?: string;
    bodyFont?: string;
    borderStyle?: BorderStyle;
    headerStyle?: HeaderStyle;
    tableStyle?: TableStyle;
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

export interface CustomThemePreset {
  id: string;
  tenantId: string;
  name: string;
  tokensJson: ThemeTokens;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

// ── Component System ──────────────────────────

export interface BlockStyleOverrides {
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingHorizontal?: number;
  titleSize?: number;
  bodySize?: number;
  alignment?: 'left' | 'center' | 'right';
}

export interface FieldSchemaDef {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  defaultValue?: string;
}

export interface ComponentType {
  id: string;
  label: string;
  description: string;
  icon: string;
  category: ComponentCategory;
  fieldSchemaJson: FieldSchemaDef[];
  defaultPresetId: string;
  sortOrder: number;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ComponentPreset {
  id: string;
  componentTypeId: string;
  tenantId: string | null;
  name: string;
  description: string;
  layout: string;
  styleJson: BlockStyleOverrides;
  optionsJson: Record<string, unknown>;
  thumbnailUri: string | null;
  isDefault: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

// ── Template Building Blocks ───────────────────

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
  fields: TemplateField[];
  visible: boolean;
  removable: boolean;
  order: number;
  presetId?: string;
  presetSource?: 'system' | 'custom';
  styleOverrides?: BlockStyleOverrides;
  typeOptions?: Record<string, unknown>;
}

export type TableColumnRole = 'description' | 'quantity' | 'rate' | 'amount' | 'none';

export interface TableColumn {
  id: string;
  label: string;
  type: FieldType;
  role: TableColumnRole;
  width?: number;
}

export interface TableConfig {
  columns: TableColumn[];
  showGst: boolean;
  gstPercent: number;
}

// ── Core Entities ──────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  industryPackId: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  gstNo: string;
  panNo: string;
  logoUri: string;
  brandColor: string;
  defaultThemeJson: string;
  plan: Plan;
  trialEndsAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  tenantId: string;
  parentId: string | null;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TemplateCollection {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  source: 'default' | 'custom';
  position: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Template {
  id: string;
  tenantId: string;
  name: string;
  subtitle: string;
  icon: string;
  docType: DocType;
  source: TemplateSource;
  collectionId: string | null;
  baseTemplateId?: string;
  industryPackId?: string;
  theme: ThemeConfig;
  sections: TemplateSection[];
  numberingKey?: string;
  thumbnailUri?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Document {
  id: string;
  tenantId: string;
  folderId: string | null;
  templateId: string | null;
  templateName: string;
  docType: DocType;
  docNumber: string | null;
  clientName: string | null;
  status: DocumentStatus;
  theme: ThemeConfig;
  sections: TemplateSection[];
  totalAmount: number | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ExportedFile {
  id: string;
  tenantId: string;
  documentId: string;
  fileName: string;
  filePath: string;
  exportedAt: string;
}

export interface NumberSequence {
  id: string;
  tenantId: string;
  docType: DocType;
  prefix: string;
  includeYear: boolean;
  nextNumber: number;
  padding: number;
}

export interface TermSet {
  id: string;
  tenantId: string;
  name: string;
  terms: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Notification {
  id: string;
  tenantId: string;
  type: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export interface IndustryPack {
  id: string;
  version: string;
  name: string;
  icon: string;
  docTypes: string[];
  labels: Record<string, string>;
  templates: Template[];
  termSets: TermSet[];
}

// ── Navigation ─────────────────────────────────

// Navigation param lists use `type` (not `interface`) so they
// satisfy React Navigation's `ParamListBase` index-signature constraint.

export type RootStackParamList = {
  MainTabs: undefined;
  DocumentWizard: { folderId?: string } | undefined;
  Editor: { documentId?: string; templateId?: string };
  Preview: { documentId: string };
  ShareSheet: { documentId: string };
  TemplatePreview: { templateId: string };
  TemplateEditor: { templateId?: string; baseTemplateId?: string; collectionId?: string };
  ThemeGallery: { context?: 'branding' | 'template' } | undefined;
  DocumentInfo: { documentId: string };
  Notifications: undefined;
};

export type DocumentsStackParamList = {
  DocumentsList: undefined;
  FolderView: { folderId: string; folderName: string };
};

export type AuthStackParamList = {
  Welcome: undefined;
  IndustrySelect: undefined;
  EmailOtp: undefined;
  CreateProfile: undefined;
  BusinessSetup: undefined;
  TrialActivated: undefined;
  Login: undefined;
  PasswordReset: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Documents: undefined;
  Templates: undefined;
  Settings: undefined;
};

export type SettingsStackParamList = {
  SettingsHub: undefined;
  BusinessProfile: undefined;
  Branding: undefined;
  DocumentDefaults: undefined;
  TeamMembers: undefined;
  PlanBilling: undefined;
  DataBackup: undefined;
  Security: undefined;
  HelpAbout: undefined;
};
