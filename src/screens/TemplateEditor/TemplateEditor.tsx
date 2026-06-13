// ──────────────────────────────────────────────
// DocCraft — TP-02 Template Editor
// ──────────────────────────────────────────────
// A single screen with three bottom mode tabs —
// Fields / Theme / Preview — that switch the content
// area. The navbar has a close (X), a tap-to-rename
// template name, and a Save button whose menu offers
// Save / Save as Copy / Set as default.
//
// Loads a template by `templateId`, or forks from
// `baseTemplateId`, falling back to a mock template so
// the screen works standalone.
// ──────────────────────────────────────────────

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import type {
  BlockStyleOverrides,
  RootStackParamList,
  SectionBlockType,
  Template,
  TemplateField,
  TemplateSection,
  ThemeConfig,
} from '../../types';

type ThemeOverrides = NonNullable<ThemeConfig['overrides']>;
import { generateId, getTemplate, saveTemplate, getComponentPreset } from '../../services/database';
import { useTenantContext } from '../../context/TenantContext';
import { buildMockTemplate } from '../TemplatePreview/mockTemplate';
import { FieldsMode } from './components/FieldsMode';
import { FieldEditSheet } from './components/FieldEditSheet';
import { ImagePickerSheet } from './components/ImagePickerSheet';
import { ThemeMode } from './components/ThemeMode';
import { PreviewMode } from './components/PreviewMode';
import { AddSectionSheet } from './components/AddSectionSheet';
import { StylePanel } from './components/StylePanel';
import { SaveMenu, type SaveAction } from './components/SaveMenu';

type TemplateEditorRoute = RouteProp<RootStackParamList, 'TemplateEditor'>;
type EditorMode = 'fields' | 'theme' | 'preview';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface ModeTab {
  mode: EditorMode;
  label: string;
  icon: IoniconsName;
}

const MODE_TABS: ModeTab[] = [
  { mode: 'fields', label: 'Fields', icon: 'create' },
  { mode: 'theme', label: 'Theme', icon: 'color-palette' },
  { mode: 'preview', label: 'Preview', icon: 'eye' },
];

const DEFAULT_SECTION_TITLE: Record<SectionBlockType, string> = {
  header: 'Header & Logo',
  'info-card': 'Info Card',
  table: 'Line Items',
  'terms-list': 'Terms & Conditions',
  'text-block': 'Text Block',
  'signature-row': 'Signatures',
  checklist: 'Checklist',
  'image-block': 'Image',
  divider: 'Divider',
  spacer: 'Spacer',
  'page-break': 'Page Break',
  footer: 'Document Footer',
};

const newField = (order: number): TemplateField => ({
  id: generateId(),
  label: 'New Field',
  type: 'text',
  value: '',
  required: false,
  options: [],
  order,
});

const defaultFooterFields = (): TemplateField[] => [
  {
    id: generateId(),
    label: 'Blessing Line',
    type: 'text',
    value: '',
    required: false,
    options: [],
    order: 0,
  },
  {
    id: generateId(),
    label: 'Footer Note',
    type: 'text',
    value: '',
    required: false,
    options: [],
    order: 1,
  },
];

const defaultHeaderFields = (): TemplateField[] => [
  {
    id: generateId(),
    label: 'Tagline',
    type: 'text',
    value: '',
    required: false,
    options: [],
    order: 0,
  },
];

const newSection = (type: SectionBlockType, order: number, presetId?: string): TemplateSection => {
  let fields: TemplateField[] = [];
  if (type === 'footer') {
    fields = defaultFooterFields();
  } else if (type === 'header') {
    fields = defaultHeaderFields();
  } else if (!(type === 'signature-row' || type === 'divider' || type === 'spacer' || type === 'page-break')) {
    fields = [newField(0)];
  }
  return {
    id: generateId(),
    title: DEFAULT_SECTION_TITLE[type],
    type,
    fields,
    visible: true,
    removable: type !== 'header' && type !== 'footer',
    order,
    presetId,
    presetSource: presetId ? 'system' : undefined,
  };
};

const TemplateEditorScreen = (): React.JSX.Element => {
  const navigation = useNavigation() as any;
  const route = useRoute<TemplateEditorRoute>();
  const { templateId, baseTemplateId, collectionId } = route.params ?? {};
  const { tenant, tenantId } = useTenantContext();

  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<EditorMode>('fields');
  const [presetId, setPresetId] = useState<string>('royal-maroon');
  const [themeOverrides, setThemeOverrides] = useState<ThemeOverrides>({});
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState('');
  const [addSheetVisible, setAddSheetVisible] = useState(false);
  const [saveMenuVisible, setSaveMenuVisible] = useState(false);
  const [stylePanelVisible, setStylePanelVisible] = useState(false);
  const [stylePanelSection, setStylePanelSection] = useState<TemplateSection | null>(null);
  const [fieldEditVisible, setFieldEditVisible] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<TemplateField | null>(null);
  const [imagePickerVisible, setImagePickerVisible] = useState(false);
  const [imagePickerSectionId, setImagePickerSectionId] = useState<string | null>(null);

  // ── Load / fork template ────────────────────
  useEffect(() => {
    let cancelled = false;

    const load = async (): Promise<void> => {
      const sourceId = templateId ?? baseTemplateId;
      try {
        const fromDb = sourceId ? await getTemplate(sourceId) : null;
        if (cancelled) {
          return;
        }
        const base = fromDb ?? buildMockTemplate(sourceId ?? 'tpl-royal-quote');
        const now = new Date().toISOString();
        let resolved: Template;
        if (baseTemplateId) {
          // Fork: new ID + copy name
          resolved = {
            ...base,
            tenantId,
            id: generateId(),
            name: `${base.name} Copy`,
            source: 'custom',
            baseTemplateId,
            collectionId: collectionId ?? base.collectionId ?? null,
          };
        } else if (templateId) {
          // Editing existing: preserve as-is (tenantId already correct from DB)
          resolved = base;
        } else {
          // Brand new blank template: fresh ID + blank source
          resolved = {
            ...base,
            tenantId,
            id: generateId(),
            name: 'Untitled Template',
            source: 'blank',
            collectionId: collectionId ?? null,
            createdAt: now,
            updatedAt: now,
          };
        }
        // Ensure header section exists at order 0
        if (!resolved.sections.find((s) => s.type === 'header')) {
          const headerSection: TemplateSection = {
            id: generateId(),
            title: 'Header & Logo',
            type: 'header',
            fields: defaultHeaderFields(),
            visible: true,
            removable: false,
            order: 0,
          };
          resolved = {
            ...resolved,
            sections: [
              headerSection,
              ...resolved.sections.map((s) => ({ ...s, order: s.order + 1 })),
            ],
          };
        }
        // Ensure footer section exists at the end
        if (!resolved.sections.find((s) => s.type === 'footer')) {
          const maxOrder = resolved.sections.reduce((m, s) => Math.max(m, s.order), -1);
          const footerSection: TemplateSection = {
            id: generateId(),
            title: 'Document Footer',
            type: 'footer',
            fields: defaultFooterFields(),
            visible: true,
            removable: false,
            order: maxOrder + 1,
          };
          resolved = { ...resolved, sections: [...resolved.sections, footerSection] };
        }
        setTemplate(resolved);
        setName(resolved.name);
        setPresetId(resolved.theme.presetId);
        setThemeOverrides(resolved.theme.overrides ?? {});
      } catch (error) {
        console.error('Failed to load template for editor:', error);
        if (!cancelled) {
          const mock = buildMockTemplate('tpl-royal-quote');
          setTemplate(mock);
          setName(mock.name);
          setPresetId(mock.theme.presetId);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [templateId, baseTemplateId, collectionId, tenantId]);

  // ── Section mutations (Fields mode) ─────────
  const updateSections = useCallback(
    (mapper: (sections: TemplateSection[]) => TemplateSection[]) => {
      setTemplate((prev) =>
        prev ? { ...prev, sections: mapper(prev.sections) } : prev
      );
    },
    []
  );

  const handleToggleVisibility = useCallback(
    (sectionId: string) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId ? { ...s, visible: !s.visible } : s
        )
      );
    },
    [updateSections]
  );

  const handleDeleteSection = useCallback(
    (sectionId: string) => {
      updateSections((sections) =>
        sections.filter((s) => !(s.id === sectionId && s.removable))
      );
    },
    [updateSections]
  );

  const handleOpenImagePicker = useCallback(
    (sectionId: string) => {
      setImagePickerSectionId(sectionId);
      setImagePickerVisible(true);
    },
    []
  );

  const handleAddField = useCallback(
    (sectionId: string) => {
      const section = template?.sections.find((s) => s.id === sectionId);
      if (section?.type === 'image-block' || section?.type === 'header') {
        handleOpenImagePicker(sectionId);
        return;
      }
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, fields: [...s.fields, newField(s.fields.length)] }
            : s
        )
      );
    },
    [updateSections, template, handleOpenImagePicker]
  );

  const handleAddSectionType = useCallback(
    (type: SectionBlockType, presetId?: string) => {
      setAddSheetVisible(false);
      updateSections((sections) => [...sections, newSection(type, sections.length, presetId)]);
    },
    [updateSections]
  );

  // ── Block duplicate ─────────────────────────
  const handleDuplicateSection = useCallback(
    (sectionId: string) => {
      updateSections((sections) => {
        const source = sections.find((s) => s.id === sectionId);
        if (!source) return sections;
        const copy: TemplateSection = {
          ...source,
          id: generateId(),
          title: `${source.title} (copy)`,
          order: sections.length,
          fields: source.fields.map((f) => ({ ...f, id: generateId() })),
        };
        return [...sections, copy];
      });
    },
    [updateSections]
  );

  // ── Block reorder ──────────────────────────
  const handleReorderSections = useCallback(
    (reordered: TemplateSection[]) => {
      setTemplate((prev) => (prev ? { ...prev, sections: reordered } : prev));
    },
    []
  );

  // ── Block title rename ─────────────────────
  const handleRenameSection = useCallback(
    (sectionId: string, newTitle: string) => {
      updateSections((sections) =>
        sections.map((s) => (s.id === sectionId ? { ...s, title: newTitle } : s))
      );
    },
    [updateSections]
  );

  // ── Image block ─────────────────────────────
  const handleImageSelected = useCallback(
    (uri: string) => {
      if (!imagePickerSectionId) return;
      updateSections((sections) =>
        sections.map((s) => {
          if (s.id !== imagePickerSectionId) return s;
          const isHeader = s.type === 'header';
          const fieldLabel = isHeader ? 'Logo' : 'Image';
          const imageField = s.fields.find(
            (f) => f.label === 'Image' || f.label === 'Logo' || f.label === 'Logo Image',
          );
          if (imageField) {
            return {
              ...s,
              fields: s.fields.map((f) =>
                f.id === imageField.id ? { ...f, value: uri } : f
              ),
            };
          }
          return {
            ...s,
            fields: [
              ...s.fields,
              {
                id: generateId(),
                label: fieldLabel,
                type: 'text' as const,
                value: uri,
                required: false,
                options: [],
                order: s.fields.length,
              },
            ],
          };
        })
      );
    },
    [imagePickerSectionId, updateSections]
  );

  // ── Field edit ─────────────────────────────
  const handleOpenFieldEdit = useCallback(
    (sectionId: string, field: TemplateField) => {
      setEditingSectionId(sectionId);
      setEditingField(field);
      setFieldEditVisible(true);
    },
    []
  );

  const handleSaveField = useCallback(
    (updated: TemplateField) => {
      if (!editingSectionId) return;
      updateSections((sections) =>
        sections.map((s) =>
          s.id === editingSectionId
            ? { ...s, fields: s.fields.map((f) => (f.id === updated.id ? updated : f)) }
            : s
        )
      );
    },
    [editingSectionId, updateSections]
  );

  const handleDeleteField = useCallback(
    (fieldId: string) => {
      if (!editingSectionId) return;
      updateSections((sections) =>
        sections.map((s) =>
          s.id === editingSectionId
            ? { ...s, fields: s.fields.filter((f) => f.id !== fieldId) }
            : s
        )
      );
    },
    [editingSectionId, updateSections]
  );

  // ── Table row management ────────────────────
  const handleUpdateField = useCallback(
    (sectionId: string, updated: TemplateField) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, fields: s.fields.map((f) => (f.id === updated.id ? updated : f)) }
            : s
        )
      );
    },
    [updateSections]
  );

  const handleAddTableRow = useCallback(
    (sectionId: string) => {
      updateSections((sections) =>
        sections.map((s) => {
          if (s.id !== sectionId) return s;
          const opts = s.typeOptions as Record<string, unknown> | undefined;
          const cfg = opts?.tableConfig as { columns?: { id: string; role: string; type: string }[] } | undefined;
          const cols = cfg?.columns;
          const rowData: Record<string, unknown> = {};
          if (cols && cols.length > 0) {
            for (const col of cols) {
              if (col.role === 'quantity') rowData[col.id] = 1;
              else if (col.role === 'rate' || col.type === 'money' || col.type === 'number') rowData[col.id] = 0;
              else rowData[col.id] = '';
            }
          } else {
            rowData.description = '';
            rowData.qty = 1;
            rowData.rate = 0;
          }
          const row: TemplateField = {
            id: generateId(),
            label: 'row',
            type: 'text',
            value: JSON.stringify(rowData),
            required: false,
            options: [],
            order: s.fields.length,
          };
          return { ...s, fields: [...s.fields, row] };
        })
      );
    },
    [updateSections]
  );

  const handleDeleteTableRow = useCallback(
    (sectionId: string, fieldId: string) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, fields: s.fields.filter((f) => f.id !== fieldId) }
            : s
        )
      );
    },
    [updateSections]
  );

  // ── Style panel ─────────────────────────────
  const handleOpenStylePanel = useCallback(
    (sectionId: string) => {
      const section = template?.sections.find((s) => s.id === sectionId);
      if (section) {
        setStylePanelSection(section);
        setStylePanelVisible(true);
      }
    },
    [template]
  );

  const handleUpdateBlockStyle = useCallback(
    (sectionId: string, overrides: BlockStyleOverrides) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId ? { ...s, styleOverrides: overrides } : s
        )
      );
      setStylePanelSection((prev) =>
        prev && prev.id === sectionId ? { ...prev, styleOverrides: overrides } : prev
      );
    },
    [updateSections]
  );

  const handleChangeBlockPreset = useCallback(
    (sectionId: string, newPresetId: string) => {
      getComponentPreset(newPresetId).then((preset) => {
        if (!preset) return;
        updateSections((sections) =>
          sections.map((s) =>
            s.id === sectionId
              ? {
                  ...s,
                  presetId: newPresetId,
                  presetSource: preset.tenantId ? 'custom' : 'system',
                  styleOverrides: preset.styleJson,
                  typeOptions: preset.optionsJson,
                }
              : s
          )
        );
        setStylePanelSection((prev) =>
          prev && prev.id === sectionId
            ? {
                ...prev,
                presetId: newPresetId,
                presetSource: preset.tenantId ? 'custom' : 'system',
                styleOverrides: preset.styleJson,
                typeOptions: preset.optionsJson,
              }
            : prev
        );
      });
    },
    [updateSections]
  );

  // ── Block options ───────────────────────────
  const handleUpdateBlockOptions = useCallback(
    (sectionId: string, options: Record<string, unknown>) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId ? { ...s, typeOptions: options } : s
        )
      );
      setStylePanelSection((prev) =>
        prev && prev.id === sectionId ? { ...prev, typeOptions: options } : prev
      );
    },
    [updateSections]
  );

  // ── Header section editing ──────────────────
  const handleUploadHeaderLogo = useCallback(
    (sectionId: string) => {
      handleOpenImagePicker(sectionId);
    },
    [handleOpenImagePicker],
  );

  const handleUpdateHeaderLayout = useCallback(
    (sectionId: string, layout: string) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, typeOptions: { ...(s.typeOptions ?? {}), headerLayout: layout } }
            : s,
        ),
      );
    },
    [updateSections],
  );

  const handleUpdateHeaderTypeOption = useCallback(
    (sectionId: string, key: string, value: unknown) => {
      updateSections((sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, typeOptions: { ...(s.typeOptions ?? {}), [key]: value } }
            : s,
        ),
      );
    },
    [updateSections],
  );

  const handleUpdateHeaderTagline = useCallback(
    (sectionId: string, value: string) => {
      updateSections((sections) =>
        sections.map((s) => {
          if (s.id !== sectionId) return s;
          const taglineIdx = s.fields.findIndex((f) => {
            const lower = f.label.toLowerCase();
            return lower === 'tagline' || lower === 'subtitle' || lower === 'subheading';
          });
          if (taglineIdx >= 0) {
            const updatedFields = [...s.fields];
            updatedFields[taglineIdx] = { ...updatedFields[taglineIdx], value };
            return { ...s, fields: updatedFields };
          }
          return {
            ...s,
            fields: [
              ...s.fields,
              {
                id: generateId(),
                label: 'Tagline',
                type: 'text' as const,
                value,
                required: false,
                options: [],
                order: s.fields.length,
              },
            ],
          };
        }),
      );
    },
    [updateSections],
  );

  // ── Footer section editing ──────────────────
  const handleUpdateFooterBlessingLine = useCallback(
    (sectionId: string, value: string) => {
      updateSections((sections) =>
        sections.map((s) => {
          if (s.id !== sectionId) return s;
          const idx = s.fields.findIndex((f) => {
            const lower = f.label.toLowerCase();
            return lower === 'blessing line' || lower === 'message' || lower === 'closing';
          });
          if (idx >= 0) {
            const updated = [...s.fields];
            updated[idx] = { ...updated[idx], value };
            return { ...s, fields: updated };
          }
          return {
            ...s,
            fields: [
              ...s.fields,
              {
                id: generateId(),
                label: 'Blessing Line',
                type: 'text' as const,
                value,
                required: false,
                options: [],
                order: s.fields.length,
              },
            ],
          };
        }),
      );
    },
    [updateSections],
  );

  const handleUpdateFooterNote = useCallback(
    (sectionId: string, value: string) => {
      updateSections((sections) =>
        sections.map((s) => {
          if (s.id !== sectionId) return s;
          const idx = s.fields.findIndex((f) => {
            const lower = f.label.toLowerCase();
            return lower === 'footer note' || lower === 'note' || lower === 'secondary';
          });
          if (idx >= 0) {
            const updated = [...s.fields];
            updated[idx] = { ...updated[idx], value };
            return { ...s, fields: updated };
          }
          return {
            ...s,
            fields: [
              ...s.fields,
              {
                id: generateId(),
                label: 'Footer Note',
                type: 'text' as const,
                value,
                required: false,
                options: [],
                order: s.fields.length,
              },
            ],
          };
        }),
      );
    },
    [updateSections],
  );

  // ── Theme config ───────────────────────────
  const handleSelectPreset = useCallback((id: string) => {
    setPresetId(id);
    setThemeOverrides({});
  }, []);

  const handleUpdateTheme = useCallback(
    (theme: ThemeConfig) => {
      setTemplate((prev) => (prev ? { ...prev, theme } : prev));
    },
    []
  );

  // ── Rename ──────────────────────────────────
  const commitRename = useCallback(() => {
    setRenaming(false);
    const trimmed = name.trim();
    if (trimmed) {
      setTemplate((prev) => (prev ? { ...prev, name: trimmed } : prev));
    } else {
      setName(template?.name ?? '');
    }
  }, [name, template]);

  // ── Save ────────────────────────────────────
  const [saving, setSaving] = useState(false);

  const handleSaveAction = useCallback(
    async (action: SaveAction) => {
      setSaveMenuVisible(false);
      if (!template || saving) return;
      setSaving(true);
      const now = new Date().toISOString();
      const base: Template = {
        ...template,
        tenantId,
        name: name.trim() || template.name,
        theme: {
          ...template.theme,
          presetId,
          overrides: Object.keys(themeOverrides).length > 0 ? themeOverrides : undefined,
        },
        updatedAt: now,
      };
      const toSave: Template =
        action === 'copy'
          ? {
              ...base,
              id: generateId(),
              name: `${base.name} Copy`,
              source: 'custom',
              createdAt: now,
            }
          : base;

      try {
        await saveTemplate(toSave);
      } catch (error) {
        console.error('Failed to save template:', error);
      } finally {
        setSaving(false);
      }
      navigation.goBack();
    },
    [template, name, presetId, navigation, saving, tenantId]
  );

  const bizInfo = useMemo(() => {
    if (!tenant) return undefined;
    return {
      name: tenant.name,
      ownerName: tenant.ownerName,
      phone: tenant.phone,
      email: tenant.email,
      city: tenant.city,
      address: tenant.address,
      gstNo: tenant.gstNo,
      logoUri: tenant.logoUri,
    };
  }, [tenant]);

  // ── Content per mode ────────────────────────
  const content = useMemo(() => {
    if (!template) {
      return null;
    }
    const themed: Template = { ...template, theme: { ...template.theme, presetId } };
    switch (mode) {
      case 'theme':
        return (
          <ThemeMode
            template={themed}
            selectedPresetId={presetId}
            onSelectPreset={handleSelectPreset}
            initialOverrides={themeOverrides}
            onThemeOverridesChange={setThemeOverrides}
          />
        );
      case 'preview':
        return <PreviewMode template={themed} selectedPresetId={presetId} onUpdateTheme={handleUpdateTheme} />;
      case 'fields':
      default:
        return (
          <FieldsMode
            sections={template.sections}
            onToggleVisibility={handleToggleVisibility}
            onDeleteSection={handleDeleteSection}
            onDuplicateSection={handleDuplicateSection}
            onAddField={handleAddField}
            onAddSection={() => setAddSheetVisible(true)}
            onStylePress={handleOpenStylePanel}
            onEditField={handleOpenFieldEdit}
            onReorderSections={handleReorderSections}
            onRenameSection={handleRenameSection}
            onUpdateField={handleUpdateField}
            onAddTableRow={handleAddTableRow}
            onDeleteTableRow={handleDeleteTableRow}
            onUploadHeaderLogo={handleUploadHeaderLogo}
            onUpdateHeaderLayout={handleUpdateHeaderLayout}
            onUpdateHeaderTagline={handleUpdateHeaderTagline}
            onUpdateHeaderTypeOption={handleUpdateHeaderTypeOption}
            onUpdateBlockOptions={handleUpdateBlockOptions}
            onUpdateFooterBlessingLine={handleUpdateFooterBlessingLine}
            onUpdateFooterNote={handleUpdateFooterNote}
          />
        );
    }
  }, [
    template,
    mode,
    presetId,
    themeOverrides,
    handleSelectPreset,
    handleToggleVisibility,
    handleDeleteSection,
    handleDuplicateSection,
    handleAddField,
    handleOpenStylePanel,
    handleOpenFieldEdit,
    handleReorderSections,
    handleRenameSection,
    handleUpdateField,
    handleAddTableRow,
    handleDeleteTableRow,
    handleUpdateTheme,
    handleUploadHeaderLogo,
    handleUpdateHeaderLayout,
    handleUpdateHeaderTagline,
    handleUpdateHeaderTypeOption,
    handleUpdateBlockOptions,
    handleUpdateFooterBlessingLine,
    handleUpdateFooterNote,
  ]);

  if (loading || !template) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Navbar ── */}
      <View style={styles.navbar}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Close editor"
          accessibilityRole="button"
        >
          <Ionicons name="close" size={24} color={colors.INK_2} />
        </TouchableOpacity>

        <View style={styles.nameWrap}>
          {renaming ? (
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              onBlur={commitRename}
              onSubmitEditing={commitRename}
              autoFocus
              selectTextOnFocus
              returnKeyType="done"
              accessibilityLabel="Template name"
            />
          ) : (
            <TouchableOpacity
              style={styles.nameButton}
              onPress={() => setRenaming(true)}
              activeOpacity={0.7}
              accessibilityLabel="Rename template"
              accessibilityRole="button"
            >
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
              <Ionicons name="pencil" size={14} color={colors.INK_3} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && { opacity: 0.7 }]}
          onPress={() => !saving && setSaveMenuVisible(true)}
          activeOpacity={0.85}
          accessibilityLabel="Save options"
          accessibilityRole="button"
          disabled={saving}
        >
          <Text style={styles.saveLabel}>{saving ? 'Saving…' : 'Save'}</Text>
          {!saving && <Ionicons name="chevron-down" size={16} color={colors.SURFACE} />}
        </TouchableOpacity>
      </View>

      {/* ── Mode content ── */}
      {mode === 'preview' ? (
        <View style={styles.previewArea}>{content}</View>
      ) : mode === 'fields' ? (
        <View style={styles.flex}>{content}</View>
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      )}

      {/* ── Bottom mode tabs ── */}
      <View style={styles.tabBar}>
        {MODE_TABS.map((tab) => {
          const active = tab.mode === mode;
          return (
            <TouchableOpacity
              key={tab.mode}
              style={styles.tab}
              onPress={() => setMode(tab.mode)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${tab.label} mode`}
            >
              <View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}>
                <Ionicons
                  name={tab.icon}
                  size={24}
                  color={active ? colors.PRIMARY : colors.INK_3}
                />
              </View>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <AddSectionSheet
        visible={addSheetVisible}
        onClose={() => setAddSheetVisible(false)}
        onSelect={handleAddSectionType}
      />
      <SaveMenu
        visible={saveMenuVisible}
        onClose={() => setSaveMenuVisible(false)}
        onSelect={handleSaveAction}
      />
      <StylePanel
        visible={stylePanelVisible}
        section={stylePanelSection}
        template={template}
        businessInfo={bizInfo}
        onClose={() => {
          setStylePanelVisible(false);
          setStylePanelSection(null);
        }}
        onUpdateStyle={handleUpdateBlockStyle}
        onChangePreset={handleChangeBlockPreset}
        onUpdateOptions={handleUpdateBlockOptions}
      />
      <FieldEditSheet
        visible={fieldEditVisible}
        field={editingField}
        onClose={() => {
          setFieldEditVisible(false);
          setEditingField(null);
          setEditingSectionId(null);
        }}
        onSave={handleSaveField}
        onDelete={handleDeleteField}
      />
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

export default TemplateEditorScreen;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  flex: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navbar: {
    height: sizes.APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.SM,
    backgroundColor: colors.BG,
    gap: spacing.SM,
  },
  iconButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameWrap: {
    flex: 1,
  },
  nameButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.INK,
    flexShrink: 1,
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.INK,
    paddingVertical: spacing.XS,
    borderBottomWidth: 1,
    borderBottomColor: colors.PRIMARY,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    height: 44,
    paddingHorizontal: spacing.LG,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
  },
  saveLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.SURFACE,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.MD,
    paddingBottom: spacing.XXL,
  },
  previewArea: {
    flex: 1,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.MD,
    paddingBottom: spacing.MD,
  },
  tabBar: {
    height: sizes.TAB_BAR_HEIGHT,
    flexDirection: 'row',
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...shadows.SHEET,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.XS,
  },
  tabIconWrap: {
    width: 48,
    height: 32,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapActive: {
    backgroundColor: 'rgba(0, 63, 215, 0.10)',
  },
  tabLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_3,
  },
  tabLabelActive: {
    color: colors.PRIMARY,
  },
});
