// ──────────────────────────────────────────────
// DocCraft — D-03 Document Editor Screen
// ──────────────────────────────────────────────
// Section-based document editor. Renders document
// sections as cards (info-card, table, terms-list,
// …) with a sticky chip bar for navigation, table
// row editing with live totals, debounced auto-save
// and a fixed bottom action bar.
//
// Table row model: each table row is stored as a
// TemplateField with label 'row' whose `value` is
// JSON.stringify({ description, qty, rate }). Adding
// or deleting rows manipulates the section's fields
// array. This keeps table data self-contained inside
// the existing TemplateSection/TemplateField shapes.
// ──────────────────────────────────────────────

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import type {
  Document as AppDocument,
  DocumentStatus,
  FieldType,
  RootStackParamList,
  SectionBlockType,
  TemplateField,
  TemplateSection,
} from '../../types';
import { generateId, getDocument, getTemplate, saveDocument } from '../../services/database';
import { DocevoLogo } from '../../components/DocevoLogo';
import { formatINR, relativeTime } from '../../utils/format';
import { useTenantContext } from '../../context/TenantContext';
import { ImagePickerSheet } from '../TemplateEditor/components/ImagePickerSheet';
import { saveImageLocally } from '../../services/imageStorage';

// ── Constants ────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const SECTION_ICONS: Record<SectionBlockType, IoniconsName> = {
  header: 'business-outline',
  'info-card': 'person',
  table: 'cube',
  'terms-list': 'document-text',
  'text-block': 'create',
  'signature-row': 'pencil',
  checklist: 'checkbox',
  'image-block': 'image-outline',
  divider: 'remove-outline',
  spacer: 'resize-outline',
  'page-break': 'return-down-forward-outline',
  footer: 'ribbon-outline',
};

const STATUS_LABELS: Record<DocumentStatus, string> = {
  draft: 'Drafting',
  final: 'Final',
  shared: 'Shared',
  signed: 'Signed',
};

const GST_RATE = 0.18;

/** Height of the sticky chip bar — subtracted from scroll offsets. */
const CHIP_BAR_HEIGHT = 56;

/** Auto-save interval (ms) when the document is dirty. */
const AUTO_SAVE_INTERVAL_MS = 10000;

// ── Table Row Model ──────────────────────────

interface TableRowData {
  description: string;
  qty: number;
  rate: number;
}

/** Defensive parse of a table-row field's JSON value. */
const parseTableRow = (value: string): TableRowData => {
  try {
    const parsed: unknown = JSON.parse(value);
    if (parsed !== null && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      return {
        description: typeof obj.description === 'string' ? obj.description : '',
        qty: typeof obj.qty === 'number' && Number.isFinite(obj.qty) ? obj.qty : 0,
        rate: typeof obj.rate === 'number' && Number.isFinite(obj.rate) ? obj.rate : 0,
      };
    }
  } catch {
    // fall through to default row
  }
  return { description: '', qty: 1, rate: 0 };
};

const makeRowField = (row: TableRowData, order: number): TemplateField => ({
  id: generateId(),
  label: 'row',
  type: 'text',
  value: JSON.stringify(row),
  required: false,
  options: [],
  order,
});

/** Parses numeric text input → non-negative number (0 on garbage). */
const parseNumericInput = (text: string): number => {
  const n = parseFloat(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

const tableSubtotal = (section: TemplateSection): number =>
  section.fields.reduce((sum, f) => {
    const row = parseTableRow(f.value);
    return sum + row.qty * row.rate;
  }, 0);

/** Grand total across all table sections (subtotal + GST each). */
const computeGrandTotal = (sections: TemplateSection[]): number =>
  sections
    .filter((s) => s.type === 'table')
    .reduce((sum, s) => {
      const sub = tableSubtotal(s);
      return sum + sub + sub * GST_RATE;
    }, 0);

// ── Create Document from Template ────────────

const createDocFromTemplate = async (
  templateId: string,
  tenantId: string,
): Promise<AppDocument> => {
  const template = await getTemplate(templateId);
  if (!template) throw new Error('Template not found');

  const now = new Date().toISOString();
  const docId = generateId();

  const doc: AppDocument = {
    id: docId,
    tenantId,
    folderId: null,
    templateId: template.id,
    templateName: template.name,
    docType: template.docType,
    docNumber: null,
    clientName: null,
    status: 'draft',
    theme: JSON.parse(JSON.stringify(template.theme)),
    sections: JSON.parse(JSON.stringify(template.sections)),
    totalAmount: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await saveDocument(doc);
  return doc;
};

// ── Helpers ──────────────────────────────────

const keyboardTypeFor = (type: FieldType): 'default' | 'numeric' | 'phone-pad' | 'email-address' => {
  switch (type) {
    case 'number':
    case 'money':
      return 'numeric';
    case 'phone':
      return 'phone-pad';
    case 'email':
      return 'email-address';
    default:
      return 'default';
  }
};

/** Derives the document's client name from any 'Client Name' field. */
const deriveClientName = (sections: TemplateSection[]): string | null => {
  for (const section of sections) {
    for (const field of section.fields) {
      if (field.label.toLowerCase().includes('client name') && field.value.trim()) {
        return field.value.trim();
      }
    }
  }
  return null;
};

// ── Main Screen ──────────────────────────────

type EditorRouteProp = RouteProp<RootStackParamList, 'Editor'>;

const EditorScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<EditorRouteProp>();
  const { documentId, templateId } = route.params ?? {};
  const { tenantId } = useTenantContext();

  const [doc, setDoc] = useState<AppDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [editingTerms, setEditingTerms] = useState<Record<string, boolean>>({});
  const [imagePickerVisible, setImagePickerVisible] = useState(false);
  const [imagePickerSectionId, setImagePickerSectionId] = useState<string | null>(null);
  // Re-render tick so the "Saved Xm ago" label stays fresh.
  const [, setClockTick] = useState(0);

  const scrollRef = useRef<ScrollView>(null);
  const sectionOffsets = useRef<Record<string, number>>({});
  const dirtyRef = useRef(false);
  const docRef = useRef<AppDocument | null>(null);
  /** True only when the document came from (or was saved to) the DB. */
  const persistedRef = useRef(false);

  docRef.current = doc;

  // ── Load document ───────────────────────────
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        if (documentId) {
          const fromDb = await getDocument(documentId);
          if (cancelled) return;
          if (fromDb) {
            persistedRef.current = true;
            setDoc(fromDb);
            setActiveSectionId(fromDb.sections.find((s) => s.visible)?.id ?? null);
            setLastSavedAt(fromDb.updatedAt);
            setLoading(false);
            return;
          }
        }
        if (templateId) {
          const newDoc = await createDocFromTemplate(templateId, tenantId);
          if (cancelled) return;
          persistedRef.current = true;
          setDoc(newDoc);
          setActiveSectionId(newDoc.sections.find((s) => s.visible)?.id ?? null);
          setLastSavedAt(newDoc.updatedAt);
          setLoading(false);
          return;
        }
      } catch {
        // failed to load
      }
      if (!cancelled) {
        setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [documentId, templateId, tenantId]);

  // ── Persist (auto-save + Save Draft) ────────
  const persistDocument = useCallback(async (statusOverride?: DocumentStatus) => {
    const current = docRef.current;
    if (!current) return;

    const updated: AppDocument = {
      ...current,
      status: statusOverride ?? current.status,
      clientName: deriveClientName(current.sections) ?? current.clientName,
      totalAmount: computeGrandTotal(current.sections),
      updatedAt: new Date().toISOString(),
    };
    setDoc(updated);
    dirtyRef.current = false;

    // No real document loaded (mock fallback) — skip the DB silently.
    if (!persistedRef.current) {
      setLastSavedAt(updated.updatedAt);
      return;
    }

    try {
      await saveDocument(updated);
      setLastSavedAt(updated.updatedAt);
    } catch {
      // Keep dirty so the next auto-save tick retries.
      dirtyRef.current = true;
    }
  }, []);

  // ── Auto-save every 10s when dirty + clock tick ──
  useEffect(() => {
    const timer = setInterval(() => {
      if (dirtyRef.current) {
        void persistDocument();
      }
      setClockTick((t) => t + 1);
    }, AUTO_SAVE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [persistDocument]);

  // ── Section state updates ───────────────────
  const updateSections = useCallback(
    (mapper: (sections: TemplateSection[]) => TemplateSection[]) => {
      setDoc((prev) => (prev ? { ...prev, sections: mapper(prev.sections) } : prev));
      dirtyRef.current = true;
    },
    []
  );

  const updateFieldValue = useCallback(
    (sectionId: string, fieldId: string, value: string) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, fields: s.fields.map((f) => (f.id === fieldId ? { ...f, value } : f)) }
            : s
        )
      );
    },
    [updateSections]
  );

  const updateTableRow = useCallback(
    (sectionId: string, fieldId: string, patch: Partial<TableRowData>) => {
      updateSections((sections) =>
        sections.map((s) => {
          if (s.id !== sectionId) return s;
          return {
            ...s,
            fields: s.fields.map((f) => {
              if (f.id !== fieldId) return f;
              const row = { ...parseTableRow(f.value), ...patch };
              return { ...f, value: JSON.stringify(row) };
            }),
          };
        })
      );
    },
    [updateSections]
  );

  const addTableRow = useCallback(
    (sectionId: string) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? {
                ...s,
                fields: [
                  ...s.fields,
                  makeRowField({ description: '', qty: 1, rate: 0 }, s.fields.length),
                ],
              }
            : s
        )
      );
    },
    [updateSections]
  );

  const deleteTableRow = useCallback(
    (sectionId: string, fieldId: string) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId ? { ...s, fields: s.fields.filter((f) => f.id !== fieldId) } : s
        )
      );
    },
    [updateSections]
  );

  // ── Chip navigation ─────────────────────────
  const handleSectionLayout = useCallback((sectionId: string, e: LayoutChangeEvent) => {
    sectionOffsets.current[sectionId] = e.nativeEvent.layout.y;
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    setActiveSectionId(sectionId);
    const y = sectionOffsets.current[sectionId];
    if (y !== undefined) {
      scrollRef.current?.scrollTo({
        y: Math.max(0, y - CHIP_BAR_HEIGHT - spacing.MD),
        animated: true,
      });
    }
  }, []);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const current = docRef.current;
      if (!current) return;
      const threshold = e.nativeEvent.contentOffset.y + CHIP_BAR_HEIGHT + spacing.LG;
      const visible = current.sections.filter((s) => s.visible);
      let active = visible[0]?.id ?? null;
      for (const section of visible) {
        const offset = sectionOffsets.current[section.id];
        if (offset !== undefined && offset <= threshold) {
          active = section.id;
        }
      }
      setActiveSectionId((prev) => (prev === active ? prev : active));
    },
    []
  );

  // ── Actions ─────────────────────────────────
  const handleSaveDraft = useCallback(() => {
    void persistDocument('draft');
  }, [persistDocument]);

  const handlePreview = useCallback(() => {
    const current = docRef.current;
    if (!current) return;
    // Cast: Preview lives on the root stack; avoids generic friction.
    (navigation as any).navigate('Preview', { documentId: current.id });
  }, [navigation]);

  const toggleEditTerms = useCallback((sectionId: string) => {
    setEditingTerms((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  }, []);

  const openImagePicker = useCallback((sectionId: string) => {
    setImagePickerSectionId(sectionId);
    setImagePickerVisible(true);
  }, []);

  const handleImageSelected = useCallback(
    async (uri: string) => {
      if (!imagePickerSectionId) return;
      try {
        const stored = await saveImageLocally(uri, tenantId, 'section', imagePickerSectionId);
        const sectionId = imagePickerSectionId;
        updateSections((sections) =>
          sections.map((s) => {
            if (s.id !== sectionId) return s;
            const imageField = s.fields.find(
              (f) => f.label === 'Image' || f.label === 'Logo' || f.label === 'Logo Image',
            );
            if (imageField) {
              return {
                ...s,
                fields: s.fields.map((f) =>
                  f.id === imageField.id ? { ...f, value: stored.localUri } : f,
                ),
              };
            }
            return {
              ...s,
              fields: [
                ...s.fields,
                {
                  id: generateId(),
                  label: 'Image',
                  type: 'text' as FieldType,
                  value: stored.localUri,
                  required: false,
                  options: [],
                  order: s.fields.length,
                },
              ],
            };
          }),
        );
      } catch {
        // failed to save image
      }
      setImagePickerVisible(false);
      setImagePickerSectionId(null);
    },
    [imagePickerSectionId, tenantId, updateSections],
  );

  // ── Renderers ───────────────────────────────

  const renderFieldInputs = (section: TemplateSection) => (
    <View style={styles.fieldList}>
      {section.fields.map((field) => {
        const multiline = field.type === 'multiline';
        return (
          <View key={field.id} style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>{field.label}</Text>
            <TextInput
              style={[styles.fieldInput, multiline && styles.fieldInputMultiline]}
              value={field.value}
              onChangeText={(text) => updateFieldValue(section.id, field.id, text)}
              placeholder={field.label}
              placeholderTextColor={colors.INK_3}
              keyboardType={keyboardTypeFor(field.type)}
              multiline={multiline}
              accessibilityLabel={field.label}
            />
          </View>
        );
      })}
    </View>
  );

  const renderTableSection = (section: TemplateSection) => {
    const subtotal = tableSubtotal(section);
    const tax = subtotal * GST_RATE;
    const total = subtotal + tax;

    return (
      <View>
        {/* Column headers */}
        <View style={styles.tableHeaderRow}>
          <Text style={[styles.tableHeaderLabel, styles.tableHeaderDescription]}>
            Description
          </Text>
          <Text style={[styles.tableHeaderLabel, styles.tableColQty]}>Qty</Text>
          <Text style={[styles.tableHeaderLabel, styles.tableColRate]}>Rate</Text>
          <Text style={[styles.tableHeaderLabel, styles.tableColAmount]}>Amount</Text>
          <View style={styles.tableColDelete} />
        </View>

        {/* Rows: description full-width line, then qty/rate/amount/delete */}
        {section.fields.map((field) => {
          const row = parseTableRow(field.value);
          return (
            <View key={field.id} style={styles.tableRow}>
              <TextInput
                style={styles.tableDescriptionInput}
                value={row.description}
                onChangeText={(text) =>
                  updateTableRow(section.id, field.id, { description: text })
                }
                placeholder="Item description"
                placeholderTextColor={colors.INK_3}
                accessibilityLabel="Row description"
              />
              <View style={styles.tableNumbersRow}>
                <TextInput
                  style={[styles.tableNumberInput, styles.tableColQty]}
                  value={String(row.qty)}
                  onChangeText={(text) =>
                    updateTableRow(section.id, field.id, { qty: parseNumericInput(text) })
                  }
                  keyboardType="numeric"
                  accessibilityLabel="Row quantity"
                />
                <TextInput
                  style={[styles.tableNumberInput, styles.tableColRate]}
                  value={String(row.rate)}
                  onChangeText={(text) =>
                    updateTableRow(section.id, field.id, { rate: parseNumericInput(text) })
                  }
                  keyboardType="numeric"
                  accessibilityLabel="Row rate"
                />
                <Text style={[styles.tableAmountText, styles.tableColAmount]} numberOfLines={1}>
                  {formatINR(row.qty * row.rate)}
                </Text>
                <TouchableOpacity
                  style={styles.tableColDelete}
                  onPress={() => deleteTableRow(section.id, field.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityLabel="Delete row"
                  accessibilityRole="button"
                >
                  <Ionicons name="trash-outline" size={18} color={colors.INK_3} />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* Add Row */}
        <TouchableOpacity
          style={styles.addRowButton}
          onPress={() => addTableRow(section.id)}
          activeOpacity={0.7}
          accessibilityLabel="Add row"
          accessibilityRole="button"
        >
          <Ionicons name="add" size={18} color={colors.PRIMARY} />
          <Text style={styles.addRowLabel}>Add Row</Text>
        </TouchableOpacity>

        {/* Totals */}
        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Subtotal</Text>
            <Text style={styles.totalsValue}>{formatINR(subtotal)}</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Tax (18% GST)</Text>
            <Text style={styles.totalsValue}>{formatINR(tax)}</Text>
          </View>
          <View style={[styles.totalsRow, styles.totalsGrandRow]}>
            <Text style={styles.totalsGrandLabel}>Total Amount</Text>
            <Text style={styles.totalsGrandValue}>{formatINR(total)}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderTermsSection = (section: TemplateSection) => {
    const editing = editingTerms[section.id] === true;
    return (
      <View style={styles.fieldList}>
        {section.fields.map((field) =>
          editing ? (
            <TextInput
              key={field.id}
              style={[styles.termBox, styles.termInput]}
              value={field.value}
              onChangeText={(text) => updateFieldValue(section.id, field.id, text)}
              multiline
              accessibilityLabel="Term text"
            />
          ) : (
            <View key={field.id} style={styles.termBox}>
              <Text style={styles.termText}>{field.value}</Text>
            </View>
          )
        )}
        <TouchableOpacity
          style={styles.editTermsButton}
          onPress={() => toggleEditTerms(section.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel={editing ? 'Done editing terms' : 'Edit terms'}
          accessibilityRole="button"
        >
          <Ionicons
            name={editing ? 'checkmark' : 'create-outline'}
            size={16}
            color={colors.PRIMARY}
          />
          <Text style={styles.editTermsLabel}>{editing ? 'Done' : 'Edit Terms'}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderImageBlockSection = (section: TemplateSection) => {
    const imageField = section.fields.find(
      (f) => f.label === 'Image' || f.label === 'Logo' || f.label === 'Logo Image',
    );
    const captionField = section.fields.find((f) => f.label === 'Caption');
    const imageUri = imageField?.value;

    return (
      <View style={styles.imageBlockWrap}>
        {imageUri ? (
          <TouchableOpacity
            onPress={() => openImagePicker(section.id)}
            activeOpacity={0.8}
            accessibilityLabel="Change image"
          >
            <Image
              source={{ uri: imageUri }}
              style={styles.imageBlockPreview}
              resizeMode="contain"
            />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.imageBlockPlaceholder}
            onPress={() => openImagePicker(section.id)}
            activeOpacity={0.7}
            accessibilityLabel="Add image"
            accessibilityRole="button"
          >
            <Ionicons name="image-outline" size={32} color={colors.INK_3} />
            <Text style={styles.imageBlockPlaceholderText}>Tap to add image</Text>
          </TouchableOpacity>
        )}
        {captionField && (
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Caption</Text>
            <TextInput
              style={styles.fieldInput}
              value={captionField.value}
              onChangeText={(text) => updateFieldValue(section.id, captionField.id, text)}
              placeholder="Image caption"
              placeholderTextColor={colors.INK_3}
              accessibilityLabel="Image caption"
            />
          </View>
        )}
      </View>
    );
  };

  const renderHeaderSection = (section: TemplateSection) => {
    const logoField = section.fields.find(
      (f) => f.label === 'Logo' || f.label === 'Logo Image',
    );
    const otherFields = section.fields.filter(
      (f) => f.label !== 'Logo' && f.label !== 'Logo Image',
    );
    const logoUri = logoField?.value;

    return (
      <View style={styles.fieldList}>
        <View style={styles.imageBlockWrap}>
          {logoUri ? (
            <TouchableOpacity
              onPress={() => openImagePicker(section.id)}
              activeOpacity={0.8}
              accessibilityLabel="Change logo"
            >
              <Image
                source={{ uri: logoUri }}
                style={styles.headerLogoPreview}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.headerLogoPlaceholder}
              onPress={() => openImagePicker(section.id)}
              activeOpacity={0.7}
              accessibilityLabel="Add logo"
              accessibilityRole="button"
            >
              <Ionicons name="business-outline" size={24} color={colors.INK_3} />
              <Text style={styles.imageBlockPlaceholderText}>Add Logo</Text>
            </TouchableOpacity>
          )}
        </View>
        {otherFields.map((field) => (
          <View key={field.id} style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>{field.label}</Text>
            <TextInput
              style={[styles.fieldInput, field.type === 'multiline' && styles.fieldInputMultiline]}
              value={field.value}
              onChangeText={(text) => updateFieldValue(section.id, field.id, text)}
              placeholder={field.label}
              placeholderTextColor={colors.INK_3}
              keyboardType={keyboardTypeFor(field.type)}
              multiline={field.type === 'multiline'}
              accessibilityLabel={field.label}
            />
          </View>
        ))}
      </View>
    );
  };

  const renderSectionBody = (section: TemplateSection) => {
    switch (section.type) {
      case 'table':
        return renderTableSection(section);
      case 'terms-list':
        return renderTermsSection(section);
      case 'image-block':
        return renderImageBlockSection(section);
      case 'header':
        return renderHeaderSection(section);
      default:
        // info-card, text-block, signature-row, checklist → labeled inputs
        return renderFieldInputs(section);
    }
  };

  // ── Loading state ───────────────────────────
  if (loading || !doc) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  const visibleSections = doc.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const docTitle = doc.clientName ?? doc.templateName;
  const headerLabel = `${doc.docType.toUpperCase()} · ${doc.status.toUpperCase()}`;
  const savedLabel = lastSavedAt ? `Saved ${relativeTime(lastSavedAt)}` : 'Not saved yet';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={24} color={colors.PRIMARY} />
          </TouchableOpacity>
          <DocevoLogo size={22} />
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          stickyHeaderIndices={[1]}
          onScroll={handleScroll}
          scrollEventThrottle={32}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Document header (index 0) */}
          <View style={styles.docHeader}>
            <View style={styles.docHeaderText}>
              <Text style={styles.docHeaderLabel}>{headerLabel}</Text>
              <Text style={styles.docHeaderTitle} numberOfLines={2}>
                {docTitle}
              </Text>
            </View>
            <View style={styles.statusPill}>
              <Ionicons name="pencil" size={12} color={colors.STATUS_DRAFT} />
              <Text style={styles.statusPillLabel}>{STATUS_LABELS[doc.status]}</Text>
            </View>
          </View>

          {/* Sticky chip bar (index 1) */}
          <View style={styles.chipBarWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipBarContent}
            >
              {visibleSections.map((section) => {
                const active = section.id === activeSectionId;
                return (
                  <TouchableOpacity
                    key={section.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => scrollToSection(section.id)}
                    activeOpacity={0.7}
                    accessibilityLabel={`Go to ${section.title} section`}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
                      {section.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Section cards (indices 2+) */}
          {visibleSections.map((section) => (
            <View
              key={section.id}
              style={styles.sectionCard}
              onLayout={(e) => handleSectionLayout(section.id, e)}
            >
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconCircle}>
                  <Ionicons
                    name={SECTION_ICONS[section.type]}
                    size={20}
                    color={colors.PRIMARY}
                  />
                </View>
                <Text style={styles.sectionTitle}>{section.title}</Text>
              </View>
              {renderSectionBody(section)}
            </View>
          ))}
        </ScrollView>

        {/* Bottom action bar */}
        <View style={styles.bottomBar}>
          <View style={styles.savedRow}>
            <Ionicons
              name={lastSavedAt ? 'cloud-done-outline' : 'cloud-outline'}
              size={16}
              color={colors.INK_3}
            />
            <Text style={styles.savedLabel}>{savedLabel}</Text>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.saveDraftButton}
              onPress={handleSaveDraft}
              activeOpacity={0.7}
              accessibilityLabel="Save draft"
              accessibilityRole="button"
            >
              <Text style={styles.saveDraftLabel}>Save Draft</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.previewButton}
              onPress={handlePreview}
              activeOpacity={0.8}
              accessibilityLabel="Preview and export"
              accessibilityRole="button"
            >
              <Ionicons name="send" size={18} color={colors.SURFACE} />
              <Text style={styles.previewLabel}>Preview & Export</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      <ImagePickerSheet
        visible={imagePickerVisible}
        onClose={() => {
          setImagePickerVisible(false);
          setImagePickerSectionId(null);
        }}
        onImageSelected={handleImageSelected}
      />
    </SafeAreaView>
  );
};

export default EditorScreen;

// ── Styles ───────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  flex: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Top bar
  topBar: {
    height: sizes.APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.SCREEN_GUTTER,
    backgroundColor: colors.BG,
    gap: spacing.MD,
  },
  backButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontSize: typography.TITLE,
    fontWeight: '700',
    color: colors.PRIMARY,
    letterSpacing: -0.3,
  },

  // Scroll content
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingBottom: spacing.XL,
  },

  // Document header
  docHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: spacing.SM,
    paddingBottom: spacing.BASE,
  },
  docHeaderText: {
    flex: 1,
    marginRight: spacing.MD,
  },
  docHeaderLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  docHeaderTitle: {
    fontSize: typography.LARGE_TITLE,
    fontWeight: '600',
    color: colors.INK,
    marginTop: spacing.XS,
    letterSpacing: -0.4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    backgroundColor: colors.STATUS_DRAFT_BG,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS + 2,
    borderRadius: radii.PILL,
  },
  statusPillLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.STATUS_DRAFT,
  },

  // Sticky chip bar
  chipBarWrapper: {
    backgroundColor: colors.BG,
    height: CHIP_BAR_HEIGHT,
    justifyContent: 'center',
    marginHorizontal: -spacing.SCREEN_GUTTER,
  },
  chipBarContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    gap: spacing.MD,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: spacing.LG - spacing.XS,
    paddingVertical: spacing.SM,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE,
    ...shadows.CARD,
  },
  chipActive: {
    backgroundColor: colors.PRIMARY,
  },
  chipLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_2,
  },
  chipLabelActive: {
    color: colors.SURFACE,
  },

  // Section cards
  sectionCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.LG,
    ...shadows.CARD,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    marginBottom: spacing.BASE,
  },
  sectionIconCircle: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    flex: 1,
  },

  // Labeled field inputs
  fieldList: {
    gap: spacing.BASE,
  },
  fieldGroup: {
    gap: spacing.SM,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
  },
  fieldInput: {
    height: sizes.INPUT_HEIGHT,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    paddingHorizontal: spacing.BASE,
    fontSize: 14,
    color: colors.INK,
  },
  fieldInputMultiline: {
    height: 96,
    paddingTop: spacing.MD,
    textAlignVertical: 'top',
  },

  // Table
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
    paddingBottom: spacing.SM,
  },
  tableHeaderLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  tableHeaderDescription: {
    flex: 1,
  },
  tableColQty: {
    width: 48,
    textAlign: 'center',
  },
  tableColRate: {
    width: 80,
    textAlign: 'right',
  },
  tableColAmount: {
    width: 88,
    textAlign: 'right',
  },
  tableColDelete: {
    width: 28,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  tableRow: {
    paddingVertical: spacing.MD,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.BORDER,
  },
  tableDescriptionInput: {
    fontSize: 14,
    color: colors.INK,
    padding: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  tableNumbersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: spacing.SM,
  },
  tableNumberInput: {
    fontSize: 14,
    color: colors.INK_2,
    padding: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  tableAmountText: {
    fontSize: 14,
    color: colors.INK,
    fontWeight: '500',
  },
  addRowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    height: 40,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: `${colors.PRIMARY}4D`, // primary at 30%
    marginTop: spacing.BASE,
  },
  addRowLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
  },

  // Totals
  totalsBlock: {
    marginTop: spacing.LG,
    gap: spacing.MD,
  },
  totalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalsLabel: {
    fontSize: 14,
    color: colors.INK_3,
  },
  totalsValue: {
    fontSize: 14,
    color: colors.INK,
  },
  totalsGrandRow: {
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    paddingTop: spacing.BASE,
  },
  totalsGrandLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
  },
  totalsGrandValue: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.PRIMARY,
  },

  // Terms
  termBox: {
    backgroundColor: colors.BG,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: spacing.BASE,
  },
  termText: {
    fontSize: 14,
    color: colors.INK_2,
    lineHeight: 20,
  },
  termInput: {
    fontSize: 14,
    color: colors.INK_2,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  editTermsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    alignSelf: 'flex-start',
  },
  editTermsLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
  },

  // Image block
  imageBlockWrap: {
    gap: spacing.BASE,
  },
  imageBlockPreview: {
    width: '100%',
    height: 180,
    borderRadius: radii.INPUT,
    backgroundColor: colors.BG,
  },
  imageBlockPlaceholder: {
    height: 120,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
  },
  imageBlockPlaceholderText: {
    fontSize: 12,
    color: colors.INK_3,
  },
  headerLogoPreview: {
    width: 120,
    height: 60,
    borderRadius: radii.INPUT,
    backgroundColor: colors.BG,
    alignSelf: 'center',
  },
  headerLogoPlaceholder: {
    width: 120,
    height: 60,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: spacing.XS,
  },

  // Bottom action bar
  bottomBar: {
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    padding: spacing.BASE,
    gap: spacing.MD,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  savedLabel: {
    fontSize: 12,
    color: colors.INK_3,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.MD,
  },
  saveDraftButton: {
    flex: 1,
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveDraftLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },
  previewButton: {
    flex: 1,
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY_CONTAINER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
  },
  previewLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
