import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { WebView } from 'react-native-webview';

import { colors, typography, spacing, radii, sizes, shadows } from '../../../theme/tokens';
import type { BlockStyleOverrides, ComponentPreset, SectionBlockType, Template, TemplateSection } from '../../../types';
import type { BusinessInfo } from '../../../services/renderer';
import { renderDocumentHtml } from '../../../services/renderer';
import { getComponentPresets, getComponentPreset } from '../../../services/database';
import { useTenantContext } from '../../../context/TenantContext';
import { useSaveCustomPreset } from '../../../hooks/useComponents';

type StyleTab = 'layout' | 'colors' | 'spacing' | 'options';

const TABS: Array<{ key: StyleTab; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }> = [
  { key: 'layout', label: 'Layout', icon: 'grid-outline' },
  { key: 'colors', label: 'Colors', icon: 'color-palette-outline' },
  { key: 'spacing', label: 'Spacing', icon: 'resize-outline' },
  { key: 'options', label: 'Options', icon: 'options-outline' },
];

const COLOR_SWATCHES = [
  '#FFFFFF', '#F8F9FB', '#F9F5F0', '#FFF8F0',
  '#EEF2FF', '#F0FDF4', '#FFF1F2', '#1F2937',
  '#8B0000', '#003FD7', '#22C55E', '#D97C0B',
];

interface StylePanelProps {
  visible: boolean;
  section: TemplateSection | null;
  template?: Template | null;
  businessInfo?: BusinessInfo;
  onClose: () => void;
  onUpdateStyle: (sectionId: string, overrides: BlockStyleOverrides) => void;
  onChangePreset: (sectionId: string, presetId: string) => void;
  onUpdateOptions?: (sectionId: string, options: Record<string, unknown>) => void;
}

export const StylePanel = ({
  visible,
  section,
  template,
  businessInfo,
  onClose,
  onUpdateStyle,
  onChangePreset,
  onUpdateOptions,
}: StylePanelProps): React.JSX.Element => {
  const { tenantId } = useTenantContext();
  const { save: savePreset } = useSaveCustomPreset();
  const [tab, setTab] = useState<StyleTab>('layout');
  const [presets, setPresets] = useState<ComponentPreset[]>([]);
  const [loadingPresets, setLoadingPresets] = useState(false);
  const [savingPreset, setSavingPreset] = useState(false);
  const [saveNameVisible, setSaveNameVisible] = useState(false);
  const [saveName, setSaveName] = useState('');

  const overrides = section?.styleOverrides ?? {};

  useEffect(() => {
    if (!visible || !section) {
      setTab('layout');
      return;
    }
    setLoadingPresets(true);
    getComponentPresets(section.type, tenantId)
      .then(setPresets)
      .catch(() => setPresets([]))
      .finally(() => setLoadingPresets(false));
  }, [visible, section?.type, tenantId]);

  const updateField = useCallback(
    (field: keyof BlockStyleOverrides, value: string | number | undefined) => {
      if (!section) return;
      const next: BlockStyleOverrides = { ...overrides, [field]: value };
      if (value === undefined) {
        delete (next as Record<string, unknown>)[field];
      }
      onUpdateStyle(section.id, next);
    },
    [section, overrides, onUpdateStyle]
  );

  const handlePresetPick = useCallback(
    (preset: ComponentPreset) => {
      if (!section) return;
      onChangePreset(section.id, preset.id);
    },
    [section, onChangePreset]
  );

  const typeOptions = (section?.typeOptions ?? {}) as Record<string, unknown>;

  const updateOption = useCallback(
    (key: string, value: unknown) => {
      if (!section || !onUpdateOptions) return;
      onUpdateOptions(section.id, { ...typeOptions, [key]: value });
    },
    [section, typeOptions, onUpdateOptions]
  );

  const handleSaveAsPreset = useCallback(async () => {
    if (!section || !saveName.trim()) return;
    setSavingPreset(true);
    try {
      const currentPreset = section.presetId
        ? await getComponentPreset(section.presetId)
        : null;
      const layout = currentPreset?.layout ?? 'custom';
      const mergedStyle: BlockStyleOverrides = {
        ...(currentPreset?.styleJson ?? {}),
        ...overrides,
      };
      const options = {
        ...(currentPreset?.optionsJson ?? {}),
        ...(section.typeOptions ?? {}),
      };
      await savePreset(section.type, saveName.trim(), layout, mergedStyle, options);
      setSaveNameVisible(false);
      setSaveName('');
      setLoadingPresets(true);
      getComponentPresets(section.type, tenantId)
        .then(setPresets)
        .catch(() => setPresets([]))
        .finally(() => setLoadingPresets(false));
      Alert.alert('Saved', `"${saveName.trim()}" preset saved successfully.`);
    } catch {
      Alert.alert('Error', 'Failed to save preset.');
    } finally {
      setSavingPreset(false);
    }
  }, [section, saveName, overrides, savePreset, tenantId]);

  const previewHtml = useMemo(() => {
    if (!template || !section) return '';
    return renderDocumentHtml(
      {
        sections: template.sections,
        theme: template.theme,
        templateName: template.name,
        clientName: null,
      },
      businessInfo,
    );
  }, [template, section, businessInfo]);

  const previewKeyRef = useRef(0);
  const prevHtmlRef = useRef('');
  if (previewHtml !== prevHtmlRef.current) {
    prevHtmlRef.current = previewHtml;
    previewKeyRef.current += 1;
  }

  if (!section) return <></>;

  const showPreview = !!template && !!previewHtml;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />

          {/* Live preview */}
          {showPreview && (
            <View style={styles.livePreview}>
              <WebView
                key={previewKeyRef.current}
                originWhitelist={['*']}
                source={{ html: previewHtml }}
                style={styles.livePreviewWeb}
                scrollEnabled
                nestedScrollEnabled
                javaScriptEnabled
                allowFileAccess
                allowFileAccessFromFileURLs
              />
            </View>
          )}

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>{section.title}</Text>
              <Text style={styles.subtitle}>Customize block style</Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close style panel"
            >
              <Ionicons name="close" size={22} color={colors.INK_2} />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabBar}>
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.tabItem, active && styles.tabItemActive]}
                  onPress={() => setTab(t.key)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Ionicons name={t.icon} size={18} color={active ? colors.PRIMARY : colors.INK_3} />
                  <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Tab content */}
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {tab === 'layout' && (
              <LayoutTab
                presets={presets}
                loading={loadingPresets}
                activePresetId={section.presetId}
                onPickPreset={handlePresetPick}
              />
            )}
            {tab === 'colors' && (
              <ColorsTab overrides={overrides} onUpdate={updateField} />
            )}
            {tab === 'spacing' && (
              <SpacingTab overrides={overrides} onUpdate={updateField} />
            )}
            {tab === 'options' && (
              <BlockOptionsTab
                blockType={section.type}
                options={typeOptions}
                onUpdate={updateOption}
              />
            )}
          </ScrollView>

          {/* Save as preset */}
          <TouchableOpacity
            style={styles.savePresetButton}
            onPress={() => {
              setSaveName('');
              setSaveNameVisible(true);
            }}
            activeOpacity={0.7}
            accessibilityRole="button"
          >
            <Ionicons name="bookmark-outline" size={18} color={colors.PRIMARY} />
            <Text style={styles.savePresetLabel}>Save as My Preset</Text>
          </TouchableOpacity>

          {/* Save name dialog */}
          <SaveNameDialog
            visible={saveNameVisible}
            name={saveName}
            onChangeName={setSaveName}
            saving={savingPreset}
            onCancel={() => setSaveNameVisible(false)}
            onSave={handleSaveAsPreset}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// ── Layout Tab ─────────────────────────────────

const LayoutTab = ({
  presets,
  loading,
  activePresetId,
  onPickPreset,
}: {
  presets: ComponentPreset[];
  loading: boolean;
  activePresetId: string | undefined;
  onPickPreset: (p: ComponentPreset) => void;
}): React.JSX.Element => {
  if (loading) {
    return <ActivityIndicator size="small" color={colors.PRIMARY} style={styles.tabLoader} />;
  }

  const system = presets.filter((p) => p.tenantId === null);
  const custom = presets.filter((p) => p.tenantId !== null);

  return (
    <View style={styles.tabContent}>
      {system.length > 0 && (
        <View style={styles.presetGroup}>
          <Text style={styles.groupLabel}>System Presets</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetStrip}
          >
            {system.map((p) => (
              <PresetChip
                key={p.id}
                preset={p}
                active={p.id === activePresetId}
                onPress={onPickPreset}
              />
            ))}
          </ScrollView>
        </View>
      )}
      {custom.length > 0 && (
        <View style={styles.presetGroup}>
          <Text style={styles.groupLabel}>My Presets</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetStrip}
          >
            {custom.map((p) => (
              <PresetChip
                key={p.id}
                preset={p}
                active={p.id === activePresetId}
                onPress={onPickPreset}
              />
            ))}
          </ScrollView>
        </View>
      )}
      {presets.length === 0 && (
        <Text style={styles.emptyText}>No presets for this component</Text>
      )}
    </View>
  );
};

const PresetChip = ({
  preset,
  active,
  onPress,
}: {
  preset: ComponentPreset;
  active: boolean;
  onPress: (p: ComponentPreset) => void;
}): React.JSX.Element => {
  const accent = preset.styleJson.accentColor ?? colors.PRIMARY;
  return (
    <TouchableOpacity
      style={[styles.presetChip, active && styles.presetChipActive]}
      onPress={() => onPress(preset)}
      activeOpacity={0.7}
    >
      <View style={[styles.presetChipDot, { backgroundColor: accent }]} />
      <Text style={[styles.presetChipName, active && styles.presetChipNameActive]} numberOfLines={1}>
        {preset.name}
      </Text>
      {active && <Ionicons name="checkmark-circle" size={16} color={colors.PRIMARY} />}
    </TouchableOpacity>
  );
};

// ── Colors Tab ─────────────────────────────────

const ColorsTab = ({
  overrides,
  onUpdate,
}: {
  overrides: BlockStyleOverrides;
  onUpdate: (field: keyof BlockStyleOverrides, value: string | undefined) => void;
}): React.JSX.Element => (
  <View style={styles.tabContent}>
    <ColorPicker
      label="Background"
      value={overrides.backgroundColor}
      onPick={(v) => onUpdate('backgroundColor', v)}
    />
    <ColorPicker
      label="Text"
      value={overrides.textColor}
      onPick={(v) => onUpdate('textColor', v)}
    />
    <ColorPicker
      label="Accent"
      value={overrides.accentColor}
      onPick={(v) => onUpdate('accentColor', v)}
    />
    <ColorPicker
      label="Border"
      value={overrides.borderColor}
      onPick={(v) => onUpdate('borderColor', v)}
    />

    {/* Alignment */}
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>Alignment</Text>
      <View style={styles.alignRow}>
        {(['left', 'center', 'right'] as const).map((a) => (
          <TouchableOpacity
            key={a}
            style={[styles.alignButton, overrides.alignment === a && styles.alignButtonActive]}
            onPress={() => onUpdate('alignment', overrides.alignment === a ? undefined : a)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={a === 'left' ? 'menu-outline' : a === 'center' ? 'reorder-four-outline' : 'menu-outline'}
              size={18}
              color={overrides.alignment === a ? colors.PRIMARY : colors.INK_3}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  </View>
);

const ColorPicker = ({
  label,
  value,
  onPick,
}: {
  label: string;
  value: string | undefined;
  onPick: (v: string | undefined) => void;
}): React.JSX.Element => {
  const [customHex, setCustomHex] = useState('');

  return (
    <View style={styles.colorField}>
      <View style={styles.colorFieldHeader}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {value && (
          <TouchableOpacity onPress={() => onPick(undefined)} accessibilityLabel={`Reset ${label}`}>
            <Text style={styles.resetLink}>Reset</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.swatchRow}>
        {COLOR_SWATCHES.map((hex) => (
          <TouchableOpacity
            key={hex}
            style={[
              styles.swatch,
              { backgroundColor: hex },
              value === hex && styles.swatchActive,
            ]}
            onPress={() => onPick(hex)}
            accessibilityLabel={`${label} ${hex}`}
          />
        ))}
      </View>
      <View style={styles.hexInputRow}>
        <TextInput
          style={styles.hexInput}
          placeholder="#custom"
          placeholderTextColor={colors.INK_3}
          value={customHex}
          onChangeText={setCustomHex}
          maxLength={7}
          autoCapitalize="characters"
          returnKeyType="done"
          onSubmitEditing={() => {
            if (/^#[0-9A-Fa-f]{6}$/.test(customHex)) {
              onPick(customHex.toUpperCase());
              setCustomHex('');
            }
          }}
        />
        {value && (
          <View style={styles.currentColorPreview}>
            <View style={[styles.currentColorDot, { backgroundColor: value }]} />
            <Text style={styles.currentColorText}>{value}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

// ── Spacing Tab ────────────────────────────────

const SpacingTab = ({
  overrides,
  onUpdate,
}: {
  overrides: BlockStyleOverrides;
  onUpdate: (field: keyof BlockStyleOverrides, value: number | undefined) => void;
}): React.JSX.Element => (
  <View style={styles.tabContent}>
    <SliderField
      label="Padding Top"
      value={overrides.paddingTop}
      min={0}
      max={48}
      step={4}
      onUpdate={(v) => onUpdate('paddingTop', v)}
    />
    <SliderField
      label="Padding Bottom"
      value={overrides.paddingBottom}
      min={0}
      max={48}
      step={4}
      onUpdate={(v) => onUpdate('paddingBottom', v)}
    />
    <SliderField
      label="Padding Sides"
      value={overrides.paddingHorizontal}
      min={0}
      max={48}
      step={4}
      onUpdate={(v) => onUpdate('paddingHorizontal', v)}
    />
    <SliderField
      label="Border Radius"
      value={overrides.borderRadius}
      min={0}
      max={24}
      step={2}
      onUpdate={(v) => onUpdate('borderRadius', v)}
    />
    <SliderField
      label="Border Width"
      value={overrides.borderWidth}
      min={0}
      max={4}
      step={1}
      onUpdate={(v) => onUpdate('borderWidth', v)}
    />
    <SliderField
      label="Title Size"
      value={overrides.titleSize}
      min={12}
      max={28}
      step={1}
      onUpdate={(v) => onUpdate('titleSize', v)}
    />
    <SliderField
      label="Body Size"
      value={overrides.bodySize}
      min={10}
      max={20}
      step={1}
      onUpdate={(v) => onUpdate('bodySize', v)}
    />
  </View>
);

const SliderField = ({
  label,
  value,
  min,
  max,
  step,
  onUpdate,
}: {
  label: string;
  value: number | undefined;
  min: number;
  max: number;
  step: number;
  onUpdate: (v: number | undefined) => void;
}): React.JSX.Element => (
  <View style={styles.sliderField}>
    <View style={styles.sliderHeader}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.sliderValue}>{value !== undefined ? `${value}px` : 'Default'}</Text>
    </View>
    <Slider
      style={styles.slider}
      minimumValue={min}
      maximumValue={max}
      step={step}
      value={value ?? Math.round((min + max) / 2)}
      onSlidingComplete={(v) => onUpdate(Math.round(v))}
      minimumTrackTintColor={colors.PRIMARY}
      maximumTrackTintColor={colors.BORDER}
      thumbTintColor={colors.PRIMARY}
    />
  </View>
);

// ── Block Options Tab ─────────────────────────

const DIVIDER_STYLES: Array<{ value: string; label: string }> = [
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'dotted', label: 'Dotted' },
];

const BlockOptionsTab = ({
  blockType,
  options,
  onUpdate,
}: {
  blockType: SectionBlockType;
  options: Record<string, unknown>;
  onUpdate: (key: string, value: unknown) => void;
}): React.JSX.Element => {
  switch (blockType) {
    case 'divider':
      return (
        <View style={styles.tabContent}>
          <SliderField
            label="Thickness"
            value={typeof options.thickness === 'number' ? options.thickness : 1}
            min={1}
            max={6}
            step={1}
            onUpdate={(v) => onUpdate('thickness', v)}
          />
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Style</Text>
            <View style={styles.alignRow}>
              {DIVIDER_STYLES.map((ds) => (
                <TouchableOpacity
                  key={ds.value}
                  style={[
                    styles.alignButton,
                    { width: 72 },
                    (options.style ?? 'solid') === ds.value && styles.alignButtonActive,
                  ]}
                  onPress={() => onUpdate('style', ds.value)}
                  activeOpacity={0.7}
                >
                  <Text style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: (options.style ?? 'solid') === ds.value ? colors.PRIMARY : colors.INK_3,
                  }}>
                    {ds.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      );

    case 'spacer':
      return (
        <View style={styles.tabContent}>
          <SliderField
            label="Height"
            value={typeof options.height === 'number' ? options.height : 24}
            min={8}
            max={120}
            step={4}
            onUpdate={(v) => onUpdate('height', v)}
          />
        </View>
      );

    case 'table':
      return (
        <View style={styles.tabContent}>
          <ToggleOption
            label="Zebra Striping"
            description="Alternate row background colors"
            value={options.zebraStriping === true}
            onToggle={(v) => onUpdate('zebraStriping', v)}
          />
          <ToggleOption
            label="Show Totals"
            description="Display subtotal, GST, and grand total"
            value={options.showTotals !== false}
            onToggle={(v) => onUpdate('showTotals', v)}
          />
          <ToggleOption
            label="Show Header Row"
            description="Display column headers"
            value={options.showHeader !== false}
            onToggle={(v) => onUpdate('showHeader', v)}
          />
        </View>
      );

    case 'info-card':
      return (
        <View style={styles.tabContent}>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Columns</Text>
            <View style={styles.alignRow}>
              {[1, 2, 3].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[
                    styles.alignButton,
                    { width: 52 },
                    (options.columns ?? 2) === n && styles.alignButtonActive,
                  ]}
                  onPress={() => onUpdate('columns', n)}
                  activeOpacity={0.7}
                >
                  <Text style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: (options.columns ?? 2) === n ? colors.PRIMARY : colors.INK_3,
                  }}>
                    {n}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      );

    case 'checklist':
      return (
        <View style={styles.tabContent}>
          <ToggleOption
            label="Numbered"
            description="Show numbers instead of checkboxes"
            value={options.numbered === true}
            onToggle={(v) => onUpdate('numbered', v)}
          />
        </View>
      );

    case 'terms-list':
      return (
        <View style={styles.tabContent}>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>List Style</Text>
            <View style={styles.alignRow}>
              {[
                { value: 'numbered', label: '1. 2. 3.' },
                { value: 'lettered', label: 'a. b. c.' },
                { value: 'roman', label: 'i. ii. iii.' },
              ].map((ls) => (
                <TouchableOpacity
                  key={ls.value}
                  style={[
                    styles.alignButton,
                    { width: 72 },
                    (options.listStyle ?? 'numbered') === ls.value && styles.alignButtonActive,
                  ]}
                  onPress={() => onUpdate('listStyle', ls.value)}
                  activeOpacity={0.7}
                >
                  <Text style={{
                    fontSize: 11,
                    fontWeight: '600',
                    color: (options.listStyle ?? 'numbered') === ls.value ? colors.PRIMARY : colors.INK_3,
                  }}>
                    {ls.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      );

    default:
      return (
        <View style={styles.tabContent}>
          <Text style={styles.emptyText}>No options for this block type</Text>
        </View>
      );
  }
};

const ToggleOption = ({
  label,
  description,
  value,
  onToggle,
}: {
  label: string;
  description: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}): React.JSX.Element => (
  <TouchableOpacity
    style={optStyles.row}
    onPress={() => onToggle(!value)}
    activeOpacity={0.7}
  >
    <View style={optStyles.textCol}>
      <Text style={optStyles.label}>{label}</Text>
      <Text style={optStyles.desc}>{description}</Text>
    </View>
    <View style={[optStyles.toggle, value && optStyles.toggleActive]}>
      <View style={[optStyles.toggleDot, value && optStyles.toggleDotActive]} />
    </View>
  </TouchableOpacity>
);

const optStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.MD,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
  },
  textCol: {
    flex: 1,
    marginRight: spacing.BASE,
  },
  label: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },
  desc: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
    marginTop: 2,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.BORDER,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: colors.PRIMARY,
  },
  toggleDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.SURFACE,
  },
  toggleDotActive: {
    alignSelf: 'flex-end',
  },
});

// ── Save Name Dialog ───────────────────────────

const SaveNameDialog = ({
  visible,
  name,
  onChangeName,
  saving,
  onCancel,
  onSave,
}: {
  visible: boolean;
  name: string;
  onChangeName: (n: string) => void;
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
}): React.JSX.Element => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <Pressable style={styles.dialogBackdrop} onPress={onCancel}>
      <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
        <Text style={styles.dialogTitle}>Save as Preset</Text>
        <Text style={styles.dialogSubtitle}>Give your preset a name</Text>
        <TextInput
          style={styles.dialogInput}
          placeholder="My Custom Style"
          placeholderTextColor={colors.INK_3}
          value={name}
          onChangeText={onChangeName}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={onSave}
        />
        <View style={styles.dialogActions}>
          <TouchableOpacity style={styles.dialogCancel} onPress={onCancel} activeOpacity={0.7}>
            <Text style={styles.dialogCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.dialogSave, (!name.trim() || saving) && styles.dialogSaveDisabled]}
            onPress={onSave}
            activeOpacity={0.7}
            disabled={!name.trim() || saving}
          >
            <Text style={styles.dialogSaveText}>{saving ? 'Saving…' : 'Save'}</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Pressable>
  </Modal>
);

// ── Styles ─────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 34, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.LG,
    paddingTop: spacing.MD,
    paddingBottom: spacing.XL,
    height: '90%',
    ...shadows.SHEET,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE_2,
    marginBottom: spacing.SM,
  },
  livePreview: {
    height: 180,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    overflow: 'hidden',
    marginBottom: spacing.MD,
  },
  livePreviewWeb: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
  },
  subtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    marginTop: spacing.XS,
  },
  closeButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.SURFACE_2,
    borderRadius: radii.PILL,
    padding: spacing.XS,
    marginTop: spacing.BASE,
    marginBottom: spacing.BASE,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.XS,
    height: 38,
    borderRadius: radii.PILL,
  },
  tabItemActive: {
    backgroundColor: colors.SURFACE,
  },
  tabLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_3,
  },
  tabLabelActive: {
    color: colors.PRIMARY,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    gap: spacing.BASE,
    paddingBottom: spacing.BASE,
  },
  tabLoader: {
    marginVertical: spacing.XL,
  },

  // Layout tab
  presetGroup: {
    gap: spacing.SM,
  },
  groupLabel: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  presetStrip: {
    gap: spacing.SM,
    paddingVertical: spacing.XS,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    paddingVertical: spacing.SM,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  presetChipActive: {
    borderColor: colors.PRIMARY,
    backgroundColor: `${colors.PRIMARY}0D`,
  },
  presetChipDot: {
    width: 12,
    height: 12,
    borderRadius: radii.PILL,
  },
  presetChipName: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
  },
  presetChipNameActive: {
    color: colors.PRIMARY,
  },
  emptyText: {
    fontSize: typography.BODY,
    color: colors.INK_3,
    textAlign: 'center',
    paddingVertical: spacing.XL,
  },

  // Colors tab
  fieldRow: {
    gap: spacing.SM,
  },
  fieldLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
  },
  alignRow: {
    flexDirection: 'row',
    gap: spacing.SM,
  },
  alignButton: {
    width: 44,
    height: 36,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alignButtonActive: {
    borderColor: colors.PRIMARY,
    backgroundColor: `${colors.PRIMARY}0D`,
  },
  colorField: {
    gap: spacing.SM,
  },
  colorFieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resetLink: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.SM,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.BORDER,
  },
  swatchActive: {
    borderWidth: 2,
    borderColor: colors.PRIMARY,
  },
  hexInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
  },
  hexInput: {
    flex: 1,
    height: 36,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    paddingHorizontal: spacing.MD,
    fontSize: typography.CAPTION,
    color: colors.INK,
  },
  currentColorPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  currentColorDot: {
    width: 18,
    height: 18,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
  },
  currentColorText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_2,
  },

  // Spacing tab
  sliderField: {
    gap: spacing.XS,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderValue: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  slider: {
    width: '100%',
    height: 32,
  },

  // Save as preset button
  savePresetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    height: sizes.TOUCH_TARGET,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: `${colors.PRIMARY}4D`,
    marginTop: spacing.BASE,
  },
  savePresetLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
  },

  // Save dialog
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 34, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialog: {
    width: '85%',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.SHEET,
    padding: spacing.LG,
    ...shadows.SHEET,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.INK,
  },
  dialogSubtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    marginTop: spacing.XS,
    marginBottom: spacing.BASE,
  },
  dialogInput: {
    height: sizes.INPUT_HEIGHT,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    paddingHorizontal: spacing.BASE,
    fontSize: typography.BODY,
    color: colors.INK,
    marginBottom: spacing.BASE,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.MD,
  },
  dialogCancel: {
    height: sizes.TOUCH_TARGET,
    paddingHorizontal: spacing.LG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_3,
  },
  dialogSave: {
    height: sizes.TOUCH_TARGET,
    paddingHorizontal: spacing.LG,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogSaveDisabled: {
    opacity: 0.5,
  },
  dialogSaveText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
