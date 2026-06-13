// ──────────────────────────────────────────────
// TemplateEditor — Theme Mode
// ──────────────────────────────────────────────

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, shadows } from '../../../theme/tokens';
import type {
  BorderStyle,
  HeaderStyle,
  TableStyle,
  Template,
  ThemeConfig,
  ThemeTokens,
} from '../../../types';
import { THEME_PRESETS, registerCustomPreset } from '../../../theme/presets';
import { renderDocumentHtml } from '../../../services/renderer';
import { useCustomThemePresets } from '../../../hooks/useCustomThemePresets';
import { useTenantContext } from '../../../context/TenantContext';

// ── Types ─────────────────────────────────────

type ThemeOverrides = NonNullable<ThemeConfig['overrides']>;
type ColorTarget = 'primary' | 'accent' | 'background' | 'bgSoft';
type FontTarget = 'headingFont' | 'bodyFont';
type AccordionKey = 'colors' | 'fonts' | 'borders' | 'header' | 'footer';

// ── Color math ────────────────────────────────

const isValidHex = (v: string): boolean => /^#[0-9A-Fa-f]{6}$/.test(v);

function hslToHex(h: number, s: number, l: number): string {
  const sN = s / 100;
  const lN = l / 100;
  const a = sN * Math.min(lN, 1 - lN);
  const f = (n: number): string => {
    const k = (n + h / 30) % 12;
    const c = lN - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

const HUE_STEPS = Array.from({ length: 18 }, (_, i) => i * 20);
const SHADE_LEVELS = [15, 25, 35, 45, 55, 65, 75, 85];

// ── Constants ─────────────────────────────────

const PRESET_NAMES: Record<string, string> = {
  'royal-maroon': 'Royal Maroon',
  'ivory-minimal': 'Ivory Minimal',
  'slate-professional': 'Slate Professional',
  botanical: 'Botanical',
  'midnight-luxury': 'Midnight Luxury',
  festive: 'Festive',
  'machine-print': 'Machine Print',
  'corporate-modern': 'Corporate Modern',
  'ocean-breeze': 'Ocean Breeze',
  'rose-gold': 'Rose Gold',
  'rustic-charm': 'Rustic Charm',
  'art-deco': 'Art Deco',
  'sunset-warm': 'Sunset Warm',
  'nordic-frost': 'Nordic Frost',
  'classic-serif': 'Classic Serif',
  'lavender-dream': 'Lavender Dream',
  'emerald-elite': 'Emerald Elite',
  typewriter: 'Typewriter',
  'cherry-blossom': 'Cherry Blossom',
  'monochrome-bold': 'Monochrome Bold',
  'sapphire-regal': 'Sapphire Regal',
};

const PRESET_IDS = Object.keys(THEME_PRESETS);

const STANDARD_SWATCHES = [
  '#FFFFFF', '#FFFEF7', '#FDF8F0', '#F5F3EF', '#F1F5F9', '#E8EAED',
  '#000000', '#1A1A1A', '#2C2C2C', '#1E293B', '#0F1222', '#1B1B2F',
  '#6E1423', '#8B3A62', '#0C4A6E', '#064E3B', '#5B21B6', '#C2410C',
  '#C5A059', '#D4AF37', '#10B981', '#3B82F6', '#C084FC', '#F59E0B',
];

interface FontOption {
  value: string;
  category: string;
}

const FONT_OPTIONS: FontOption[] = [
  { value: 'Playfair Display', category: 'Serif' },
  { value: 'Cormorant Garamond', category: 'Serif' },
  { value: 'Cormorant', category: 'Serif' },
  { value: 'Fraunces', category: 'Serif' },
  { value: 'Merriweather', category: 'Serif' },
  { value: 'Cinzel', category: 'Serif' },
  { value: 'Libre Baskerville', category: 'Serif' },
  { value: 'Source Serif 4', category: 'Serif' },
  { value: 'DM Serif Display', category: 'Serif' },
  { value: 'Inter', category: 'Sans-serif' },
  { value: 'Poppins', category: 'Sans-serif' },
  { value: 'Montserrat', category: 'Sans-serif' },
  { value: 'Lato', category: 'Sans-serif' },
  { value: 'Open Sans', category: 'Sans-serif' },
  { value: 'DM Sans', category: 'Sans-serif' },
  { value: 'Sora', category: 'Sans-serif' },
  { value: 'Outfit', category: 'Sans-serif' },
  { value: 'Nunito', category: 'Sans-serif' },
  { value: 'Nunito Sans', category: 'Sans-serif' },
  { value: 'Raleway', category: 'Sans-serif' },
  { value: 'Quicksand', category: 'Sans-serif' },
  { value: 'Mulish', category: 'Sans-serif' },
  { value: 'Roboto', category: 'Sans-serif' },
  { value: 'Source Sans 3', category: 'Sans-serif' },
  { value: 'Poiret One', category: 'Decorative' },
  { value: 'Josefin Sans', category: 'Decorative' },
  { value: 'Bebas Neue', category: 'Decorative' },
  { value: 'Yatra One', category: 'Decorative' },
  { value: 'Special Elite', category: 'Decorative' },
  { value: 'Courier Prime', category: 'Decorative' },
  { value: 'IBM Plex Mono', category: 'Decorative' },
];

const BORDER_STYLE_OPTIONS: { label: string; value: BorderStyle; icon: string }[] = [
  { label: 'Royal', value: 'royal', icon: '⬛' },
  { label: 'Line', value: 'line', icon: '▭' },
  { label: 'Double', value: 'double', icon: '⬓' },
  { label: 'Thick', value: 'thick', icon: '▌' },
  { label: 'None', value: 'none', icon: '○' },
];

const TABLE_STYLE_OPTIONS: { label: string; value: TableStyle }[] = [
  { label: 'Filled', value: 'filled' },
  { label: 'Lined', value: 'lined' },
];

const HEADER_STYLE_OPTIONS: { label: string; value: HeaderStyle }[] = [
  { label: 'Monogram', value: 'monogram' },
  { label: 'Logo', value: 'logo' },
  { label: 'Minimal', value: 'minimal' },
];

const ACCORDIONS: { key: AccordionKey; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'colors', label: 'Colors', icon: 'color-palette-outline' },
  { key: 'fonts', label: 'Fonts', icon: 'text-outline' },
  { key: 'borders', label: 'Borders', icon: 'square-outline' },
  { key: 'header', label: 'Header', icon: 'browsers-outline' },
  { key: 'footer', label: 'Footer', icon: 'remove-outline' },
];

// ── Props ─────────────────────────────────────

interface ThemeModeProps {
  template: Template;
  selectedPresetId: string;
  onSelectPreset: (presetId: string) => void;
  initialOverrides?: ThemeOverrides;
  onThemeOverridesChange?: (overrides: ThemeOverrides) => void;
}

// ── Main Component ────────────────────────────

export const ThemeMode = ({
  template,
  selectedPresetId,
  onSelectPreset,
  initialOverrides,
  onThemeOverridesChange,
}: ThemeModeProps): React.JSX.Element => {
  const navigation = useNavigation() as any;
  const { tenant, tenantId } = useTenantContext();
  const [open, setOpen] = useState<AccordionKey | null>('colors');
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const { presets: customPresets, addPreset, removePreset } = useCustomThemePresets(tenantId);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [presetNameDraft, setPresetNameDraft] = useState('');

  // ── Override state ────────────────────────
  const [localOverrides, setLocalOverrides] = useState<ThemeOverrides>(
    () => initialOverrides ?? {}
  );

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onThemeOverridesChange?.(localOverrides);
  }, [localOverrides, onThemeOverridesChange]);

  // ── Color picker state ────────────────────
  const [colorTarget, setColorTarget] = useState<ColorTarget | null>(null);
  const [colorHex, setColorHex] = useState('');

  // ── Font picker state ─────────────────────
  const [fontTarget, setFontTarget] = useState<FontTarget | null>(null);
  const [fontSearch, setFontSearch] = useState('');

  // ── Preset registration ───────────────────
  useEffect(() => {
    for (const cp of customPresets) {
      registerCustomPreset(cp.id, cp.tokensJson);
    }
  }, [customPresets]);

  // ── Effective tokens ──────────────────────
  const baseTokens: ThemeTokens =
    THEME_PRESETS[selectedPresetId] ??
    customPresets.find((cp) => cp.id === selectedPresetId)?.tokensJson ??
    THEME_PRESETS['royal-maroon'];

  const effectiveTokens: ThemeTokens = {
    ...baseTokens,
    ...(localOverrides.primary != null && { primary: localOverrides.primary }),
    ...(localOverrides.accent != null && { accent: localOverrides.accent }),
    ...(localOverrides.background != null && { bgPage: localOverrides.background }),
    ...(localOverrides.bgSoft != null && { bgSoft: localOverrides.bgSoft }),
    ...(localOverrides.headingFont != null && { headingFont: localOverrides.headingFont }),
    ...(localOverrides.bodyFont != null && { bodyFont: localOverrides.bodyFont }),
    ...(localOverrides.borderStyle != null && { borderStyle: localOverrides.borderStyle }),
    ...(localOverrides.headerStyle != null && { headerStyle: localOverrides.headerStyle }),
    ...(localOverrides.tableStyle != null && { tableStyle: localOverrides.tableStyle }),
  };

  // ── Live preview HTML ─────────────────────
  const html = useMemo(
    () =>
      renderDocumentHtml(
        {
          sections: template.sections,
          theme: { presetId: selectedPresetId, overrides: localOverrides },
          templateName: template.name,
          clientName: null,
        },
        tenant
          ? {
              name: tenant.name,
              ownerName: tenant.ownerName,
              phone: tenant.phone,
              email: tenant.email,
              city: tenant.city,
              address: tenant.address,
              gstNo: tenant.gstNo,
              logoUri: tenant.logoUri,
            }
          : undefined,
      ),
    [template.sections, template.name, selectedPresetId, localOverrides, tenant]
  );

  // ── Override helper ───────────────────────
  const applyOverride = useCallback(<K extends keyof ThemeOverrides>(
    key: K,
    value: ThemeOverrides[K],
  ) => {
    setLocalOverrides((prev) => ({ ...prev, [key]: value }));
  }, []);

  // ── Color picker helpers ──────────────────
  const openColorPicker = useCallback((target: ColorTarget) => {
    const current =
      target === 'primary' ? effectiveTokens.primary
      : target === 'accent' ? effectiveTokens.accent
      : target === 'bgSoft' ? effectiveTokens.bgSoft
      : effectiveTokens.bgPage;
    setColorTarget(target);
    setColorHex(current.toUpperCase());
  }, [effectiveTokens]);

  const applyColor = useCallback(() => {
    if (!colorTarget || !isValidHex(colorHex)) return;
    applyOverride(colorTarget, colorHex.toUpperCase());
    setColorTarget(null);
  }, [colorTarget, colorHex, applyOverride]);

  // Derived HSL for the hue/shade picker
  const currentHsl = useMemo((): [number, number, number] => {
    if (isValidHex(colorHex)) return hexToHsl(colorHex);
    return [0, 70, 50];
  }, [colorHex]);

  const [pickerH, pickerS, pickerL] = currentHsl;

  // ── Font picker helpers ───────────────────
  const openFontPicker = useCallback((target: FontTarget) => {
    setFontTarget(target);
    setFontSearch('');
  }, []);

  const applyFont = useCallback((value: string) => {
    if (!fontTarget) return;
    applyOverride(fontTarget, value);
    setFontTarget(null);
  }, [fontTarget, applyOverride]);

  // ── Accordion toggle ──────────────────────
  const toggle = (key: AccordionKey) =>
    setOpen((prev) => (prev === key ? null : key));

  // ── Save as preset ────────────────────────
  const handleSaveAsPreset = useCallback(() => {
    setPresetNameDraft('');
    setSaveModalVisible(true);
  }, []);

  const handleConfirmSavePreset = useCallback(async () => {
    const trimmed = presetNameDraft.trim();
    if (!trimmed) return;
    setSaveModalVisible(false);
    try {
      const saved = await addPreset(trimmed, { ...effectiveTokens });
      registerCustomPreset(saved.id, saved.tokensJson);
      onSelectPreset(saved.id);
      Alert.alert('Saved', `"${trimmed}" has been saved as a custom preset.`);
    } catch {
      Alert.alert('Error', 'Failed to save preset.');
    }
  }, [presetNameDraft, effectiveTokens, addPreset, onSelectPreset]);

  const handleDeleteCustomPreset = (presetId: string, presetName: string) => {
    Alert.alert('Delete Preset', `Remove "${presetName}" from your presets?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removePreset(presetId);
          if (selectedPresetId === presetId) onSelectPreset('royal-maroon');
        },
      },
    ]);
  };

  // ── Filtered fonts ────────────────────────
  const filteredFonts = useMemo(() => {
    const q = fontSearch.trim().toLowerCase();
    return q ? FONT_OPTIONS.filter((f) => f.value.toLowerCase().includes(q)) : FONT_OPTIONS;
  }, [fontSearch]);

  const currentFontValue =
    fontTarget === 'headingFont' ? effectiveTokens.headingFont : effectiveTokens.bodyFont;

  // ── Preset swatches for color picker ─────
  const presetSwatches = [
    baseTokens.primary,
    baseTokens.accent,
    baseTokens.bgPage,
    baseTokens.bgSoft,
  ];

  const colorTargetLabel =
    colorTarget === 'primary' ? 'Primary Color'
    : colorTarget === 'accent' ? 'Accent Color'
    : colorTarget === 'bgSoft' ? 'Soft Background'
    : 'Page Color';

  const fontTargetLabel =
    fontTarget === 'headingFont' ? 'Heading Font' : 'Body Font';

  return (
    <View style={styles.container}>
      {/* ── Live preview — WebView wrapped in pointerEvents="none" so parent ScrollView keeps scroll, expand button sits outside ── */}
      <View style={styles.previewOuter}>
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
          <WebView
            originWhitelist={['*']}
            source={{ html }}
            style={styles.previewWeb}
            allowFileAccess
            allowFileAccessFromFileURLs
            scrollEnabled={false}
            javaScriptEnabled
          />
        </View>
        <View style={styles.previewOverlay} pointerEvents="box-none">
          <TouchableOpacity style={styles.expandBtn} onPress={() => setPreviewExpanded(true)} activeOpacity={0.7}>
            <Ionicons name="expand-outline" size={16} color={colors.SURFACE} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Full-screen preview modal ── */}
      <Modal
        visible={previewExpanded}
        animationType="slide"
        onRequestClose={() => setPreviewExpanded(false)}
        statusBarTranslucent
      >
        <View style={styles.fullPreviewModal}>
          <View style={styles.fullPreviewTopBar}>
            <Text style={styles.fullPreviewTitle}>Preview</Text>
            <TouchableOpacity style={styles.fullPreviewClose} onPress={() => setPreviewExpanded(false)} activeOpacity={0.7}>
              <Ionicons name="close" size={22} color={colors.INK} />
            </TouchableOpacity>
          </View>
          <WebView
            originWhitelist={['*']}
            source={{ html }}
            style={styles.fullPreviewWeb}
            allowFileAccess
            allowFileAccessFromFileURLs
            scrollEnabled
            javaScriptEnabled
          />
        </View>
      </Modal>

      {/* ── Preset strip ── */}
      <View style={styles.groupLabelRow}>
        <Text style={styles.groupLabel}>Theme Presets</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('ThemeGallery', { context: 'template' })}
          activeOpacity={0.7}
        >
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetStrip}>
        {PRESET_IDS.map((id) => {
          const t = THEME_PRESETS[id];
          const active = id === selectedPresetId;
          return (
            <TouchableOpacity
              key={id}
              style={[styles.presetCard, active && styles.presetCardActive]}
              onPress={() => onSelectPreset(id)}
              activeOpacity={0.85}
            >
              <View style={[styles.presetThumbnail, { backgroundColor: `${t.primary}26` }]}>
                <View style={[styles.presetThumbnailAccent, { backgroundColor: t.primary }]} />
              </View>
              <Text style={[styles.presetName, active && styles.presetNameActive]} numberOfLines={1}>
                {PRESET_NAMES[id] ?? id}
              </Text>
              <Text style={styles.presetSubtitle} numberOfLines={1}>
                {t.borderStyle.charAt(0).toUpperCase() + t.borderStyle.slice(1)}
              </Text>
              {active && (
                <View style={styles.presetCheck}>
                  <Ionicons name="checkmark" size={12} color={colors.SURFACE} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
        {customPresets.map((cp) => {
          const t = cp.tokensJson;
          const active = cp.id === selectedPresetId;
          return (
            <TouchableOpacity
              key={cp.id}
              style={[styles.presetCard, active && styles.presetCardActive]}
              onPress={() => onSelectPreset(cp.id)}
              onLongPress={() => handleDeleteCustomPreset(cp.id, cp.name)}
              activeOpacity={0.85}
            >
              <View style={[styles.presetThumbnail, { backgroundColor: `${t.primary}26` }]}>
                <View style={[styles.presetThumbnailAccent, { backgroundColor: t.primary }]} />
              </View>
              <Text style={[styles.presetName, active && styles.presetNameActive]} numberOfLines={1}>
                {cp.name}
              </Text>
              <Text style={styles.presetSubtitle} numberOfLines={1}>Custom</Text>
              {active && (
                <View style={styles.presetCheck}>
                  <Ionicons name="checkmark" size={12} color={colors.SURFACE} />
                </View>
              )}
              <View style={styles.customBadge}>
                <Ionicons name="star" size={8} color={colors.PRIMARY} />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Customise section ── */}
      <View style={styles.groupLabelRow}>
        <Text style={styles.groupLabel}>Customise</Text>
        <TouchableOpacity onPress={handleSaveAsPreset} activeOpacity={0.7} style={styles.savePresetButton}>
          <Ionicons name="bookmark-outline" size={14} color={colors.PRIMARY} />
          <Text style={styles.savePresetText}>Save as Preset</Text>
        </TouchableOpacity>
      </View>

      {/* ── Accordions ── */}
      <View style={styles.accordionWrap}>
        {ACCORDIONS.map((acc) => {
          const expanded = open === acc.key;
          return (
            <View key={acc.key} style={styles.accordion}>
              <TouchableOpacity
                style={styles.accordionHeader}
                onPress={() => toggle(acc.key)}
                activeOpacity={0.7}
              >
                <Ionicons name={acc.icon} size={20} color={colors.PRIMARY} />
                <Text style={styles.accordionLabel}>{acc.label}</Text>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.INK_3} />
              </TouchableOpacity>

              {expanded && (
                <View style={styles.accordionBody}>
                  {acc.key === 'colors' && (
                    <View style={styles.rowGroup}>
                      <ColorEditRow label="Primary" value={effectiveTokens.primary} onEdit={() => openColorPicker('primary')} />
                      <ColorEditRow label="Accent" value={effectiveTokens.accent} onEdit={() => openColorPicker('accent')} />
                      <ColorEditRow label="Page" value={effectiveTokens.bgPage} onEdit={() => openColorPicker('background')} />
                      <ColorEditRow label="Soft" value={effectiveTokens.bgSoft} onEdit={() => openColorPicker('bgSoft')} />
                    </View>
                  )}

                  {acc.key === 'fonts' && (
                    <View style={styles.rowGroup}>
                      <FontEditRow label="Heading" value={effectiveTokens.headingFont} onEdit={() => openFontPicker('headingFont')} />
                      <FontEditRow label="Body" value={effectiveTokens.bodyFont} onEdit={() => openFontPicker('bodyFont')} />
                    </View>
                  )}

                  {acc.key === 'borders' && (
                    <View style={styles.rowGroup}>
                      <View style={styles.segmentRowVertLabel}>
                        <Text style={styles.overrideLabel}>Frame Style</Text>
                        <View style={styles.borderGrid}>
                          {BORDER_STYLE_OPTIONS.map((opt) => {
                            const active = effectiveTokens.borderStyle === opt.value;
                            return (
                              <TouchableOpacity
                                key={opt.value}
                                style={[styles.borderOption, active && styles.borderOptionActive]}
                                onPress={() => applyOverride('borderStyle', opt.value)}
                                activeOpacity={0.7}
                              >
                                <Text style={styles.borderOptionIcon}>{opt.icon}</Text>
                                <Text style={[styles.borderOptionText, active && styles.borderOptionTextActive]}>
                                  {opt.label}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                      <SegmentRow
                        label="Table"
                        options={TABLE_STYLE_OPTIONS}
                        value={effectiveTokens.tableStyle}
                        onChange={(v) => applyOverride('tableStyle', v as TableStyle)}
                      />
                    </View>
                  )}

                  {acc.key === 'header' && (
                    <View style={styles.rowGroup}>
                      <SegmentRow
                        label="Mark"
                        options={HEADER_STYLE_OPTIONS}
                        value={effectiveTokens.headerStyle}
                        onChange={(v) => applyOverride('headerStyle', v as HeaderStyle)}
                      />
                      <ValueRow label="Motif" value={effectiveTokens.motif} />
                    </View>
                  )}

                  {acc.key === 'footer' && (
                    <View style={styles.rowGroup}>
                      <TextEditRow
                        label="Blessing line"
                        value={localOverrides.blessingLine ?? ''}
                        onChange={(v) => applyOverride('blessingLine', v)}
                        placeholder="e.g. Thank you for your trust"
                      />
                      <TextEditRow
                        label="Footer text"
                        value={localOverrides.footerText ?? ''}
                        onChange={(v) => applyOverride('footerText', v)}
                        placeholder="e.g. © 2025 Your Business"
                      />
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* ─────────────────────────────────────────
          COLOR PICKER MODAL
      ───────────────────────────────────────── */}
      <Modal
        visible={colorTarget != null}
        transparent
        animationType="slide"
        onRequestClose={() => setColorTarget(null)}
        statusBarTranslucent
      >
        <View style={styles.modalWrapper}>
          {/* Dim backdrop — tapping closes */}
          <TouchableOpacity
            style={[StyleSheet.absoluteFillObject, styles.modalDim]}
            onPress={() => setColorTarget(null)}
            activeOpacity={1}
          />
          {/* Sheet */}
          <View style={styles.colorModalCard} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>{colorTargetLabel}</Text>

            {/* Large preview */}
            <View style={[styles.colorPreviewSwatch, { backgroundColor: isValidHex(colorHex) ? colorHex : '#CCCCCC' }]} />

            {/* Hue bar */}
            <Text style={styles.pickerLabel}>Hue</Text>
            <View style={styles.hueBar}>
              {HUE_STEPS.map((hue) => {
                const hueHex = hslToHex(hue, 90, 50);
                const isActive = Math.abs(((hue - pickerH) + 360) % 360) < 12;
                return (
                  <TouchableOpacity
                    key={hue}
                    style={[styles.hueChip, { backgroundColor: hueHex }, isActive && styles.chipActive]}
                    onPress={() => {
                      const sat = Math.max(pickerS, 55);
                      const lit = pickerL < 15 ? 25 : pickerL > 88 ? 75 : pickerL;
                      setColorHex(hslToHex(hue, sat, lit));
                    }}
                    activeOpacity={0.8}
                  />
                );
              })}
            </View>

            {/* Shade bar */}
            <Text style={styles.pickerLabel}>Shade</Text>
            <View style={styles.shadeBar}>
              {SHADE_LEVELS.map((l) => {
                const shadeHex = hslToHex(pickerH, Math.max(pickerS, 55), l);
                const isActive = Math.abs(l - pickerL) < 6;
                return (
                  <TouchableOpacity
                    key={l}
                    style={[
                      styles.shadeChip,
                      { backgroundColor: shadeHex },
                      isActive && styles.chipActive,
                      l > 82 && styles.chipBordered,
                    ]}
                    onPress={() => setColorHex(shadeHex)}
                    activeOpacity={0.8}
                  />
                );
              })}
            </View>

            {/* Hex input */}
            <Text style={styles.pickerLabel}>Custom Hex</Text>
            <View style={styles.hexInputRow}>
              <Text style={styles.hexPrefix}>#</Text>
              <TextInput
                style={styles.hexInput}
                value={colorHex.replace('#', '')}
                onChangeText={(v) =>
                  setColorHex('#' + v.replace(/[^0-9A-Fa-f]/g, '').slice(0, 6).toUpperCase())
                }
                placeholder="1A2B3C"
                placeholderTextColor={colors.INK_3}
                maxLength={6}
                autoCapitalize="characters"
                autoCorrect={false}
              />
              {isValidHex(colorHex) && (
                <View style={[styles.hexPreviewDot, { backgroundColor: colorHex }]} />
              )}
            </View>

            {/* From preset quick picks */}
            <Text style={styles.pickerLabel}>From Preset</Text>
            <View style={styles.swatchRow}>
              {presetSwatches.map((sw, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.swatchItem,
                    { backgroundColor: sw },
                    sw.toUpperCase() === colorHex && styles.swatchSelected,
                    (sw === '#FFFFFF' || sw === '#FFFEF7') && styles.swatchBordered,
                  ]}
                  onPress={() => setColorHex(sw.toUpperCase())}
                  activeOpacity={0.8}
                />
              ))}
            </View>

            {/* Standard palette */}
            <Text style={styles.pickerLabel}>Standard</Text>
            <View style={styles.swatchGrid}>
              {STANDARD_SWATCHES.map((sw) => (
                <TouchableOpacity
                  key={sw}
                  style={[
                    styles.swatchItem,
                    { backgroundColor: sw },
                    sw.toUpperCase() === colorHex && styles.swatchSelected,
                    sw === '#FFFFFF' && styles.swatchBordered,
                  ]}
                  onPress={() => setColorHex(sw.toUpperCase())}
                  activeOpacity={0.8}
                />
              ))}
            </View>

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setColorTarget(null)} activeOpacity={0.7}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveButton, !isValidHex(colorHex) && styles.modalButtonDisabled]}
                onPress={applyColor}
                activeOpacity={0.85}
                disabled={!isValidHex(colorHex)}
              >
                <Text style={styles.modalSaveText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─────────────────────────────────────────
          FONT PICKER MODAL
      ───────────────────────────────────────── */}
      <Modal
        visible={fontTarget != null}
        transparent
        animationType="slide"
        onRequestClose={() => setFontTarget(null)}
        statusBarTranslucent
      >
        <View style={styles.modalWrapper}>
          {/* Dim backdrop */}
          <TouchableOpacity
            style={[StyleSheet.absoluteFillObject, styles.modalDim]}
            onPress={() => setFontTarget(null)}
            activeOpacity={1}
          />
          {/* Sheet */}
          <View style={styles.fontModalCard} onStartShouldSetResponder={() => true}>
            <View style={styles.fontModalHeader}>
              <Text style={styles.modalTitle}>{fontTargetLabel}</Text>
              <TouchableOpacity onPress={() => setFontTarget(null)} activeOpacity={0.7} style={styles.closeButton}>
                <Ionicons name="close" size={20} color={colors.INK_2} />
              </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.fontSearchWrap}>
              <Ionicons name="search-outline" size={16} color={colors.INK_3} />
              <TextInput
                style={styles.fontSearchInput}
                value={fontSearch}
                onChangeText={setFontSearch}
                placeholder="Search fonts…"
                placeholderTextColor={colors.INK_3}
                autoCorrect={false}
              />
              {fontSearch.length > 0 && (
                <TouchableOpacity onPress={() => setFontSearch('')} activeOpacity={0.7}>
                  <Ionicons name="close-circle" size={16} color={colors.INK_3} />
                </TouchableOpacity>
              )}
            </View>

            {/* Font list */}
            <FlatList
              data={filteredFonts}
              keyExtractor={(item) => item.value}
              style={styles.fontList}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="always"
              initialNumToRender={20}
              renderItem={({ item, index }) => {
                const prevItem = filteredFonts[index - 1];
                const showCategory = !prevItem || prevItem.category !== item.category;
                const isSelected = item.value === currentFontValue;
                return (
                  <>
                    {showCategory && (
                      <Text style={styles.fontCategory}>{item.category}</Text>
                    )}
                    <TouchableOpacity
                      style={[styles.fontItem, isSelected && styles.fontItemSelected]}
                      onPress={() => applyFont(item.value)}
                      activeOpacity={0.65}
                    >
                      <Text style={[styles.fontItemText, isSelected && styles.fontItemTextSelected]}>
                        {item.value}
                      </Text>
                      {isSelected && (
                        <Ionicons name="checkmark" size={18} color={colors.PRIMARY} />
                      )}
                    </TouchableOpacity>
                  </>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* ─────────────────────────────────────────
          SAVE PRESET MODAL
      ───────────────────────────────────────── */}
      <Modal
        visible={saveModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSaveModalVisible(false)}
      >
        <View style={styles.modalWrapper}>
          <TouchableOpacity
            style={[StyleSheet.absoluteFillObject, styles.modalDim]}
            onPress={() => setSaveModalVisible(false)}
            activeOpacity={1}
          />
          <View style={[styles.colorModalCard, { paddingBottom: spacing.LG }]} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Save as Preset</Text>
            <Text style={styles.modalSubtitle}>Give your custom theme a name</Text>
            <TextInput
              style={styles.modalInput}
              value={presetNameDraft}
              onChangeText={setPresetNameDraft}
              placeholder="e.g. My Wedding Theme"
              placeholderTextColor={colors.INK_3}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleConfirmSavePreset}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setSaveModalVisible(false)} activeOpacity={0.7}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveButton, !presetNameDraft.trim() && styles.modalButtonDisabled]}
                onPress={handleConfirmSavePreset}
                activeOpacity={0.85}
                disabled={!presetNameDraft.trim()}
              >
                <Ionicons name="bookmark" size={16} color={colors.SURFACE} />
                <Text style={styles.modalSaveText}>Save Preset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ── Sub-components ────────────────────────────

const ColorEditRow = ({
  label, value, onEdit,
}: { label: string; value: string; onEdit: () => void }): React.JSX.Element => (
  <TouchableOpacity style={styles.overrideRow} onPress={onEdit} activeOpacity={0.7}>
    <Text style={styles.overrideLabel}>{label}</Text>
    <View style={styles.colorValue}>
      <View style={[styles.colorDot, { backgroundColor: value }]} />
      <Text style={styles.overrideValue}>{value.toUpperCase()}</Text>
      <Ionicons name="pencil-outline" size={14} color={colors.INK_3} />
    </View>
  </TouchableOpacity>
);

const FontEditRow = ({
  label, value, onEdit,
}: { label: string; value: string; onEdit: () => void }): React.JSX.Element => (
  <TouchableOpacity style={styles.overrideRow} onPress={onEdit} activeOpacity={0.7}>
    <Text style={styles.overrideLabel}>{label}</Text>
    <View style={styles.colorValue}>
      <Text style={styles.overrideValue} numberOfLines={1}>{value}</Text>
      <Ionicons name="pencil-outline" size={14} color={colors.INK_3} />
    </View>
  </TouchableOpacity>
);

const SegmentRow = ({
  label, options, value, onChange,
}: {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}): React.JSX.Element => (
  <View style={styles.segmentRow}>
    <Text style={styles.overrideLabel}>{label}</Text>
    <View style={styles.segmentControl}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.segmentOption, opt.value === value && styles.segmentOptionActive]}
          onPress={() => onChange(opt.value)}
          activeOpacity={0.7}
        >
          <Text style={[styles.segmentOptionText, opt.value === value && styles.segmentOptionTextActive]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

const TextEditRow = ({
  label, value, onChange, placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}): React.JSX.Element => (
  <View style={styles.textEditRow}>
    <Text style={styles.overrideLabel}>{label}</Text>
    <TextInput
      style={styles.textEditInput}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.INK_3}
      returnKeyType="done"
    />
  </View>
);

const ValueRow = ({
  label, value,
}: { label: string; value: string }): React.JSX.Element => (
  <View style={styles.overrideRow}>
    <Text style={styles.overrideLabel}>{label}</Text>
    <Text style={styles.overrideValue}>{value}</Text>
  </View>
);

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  container: { gap: spacing.BASE },

  // ── Preview ───────────────────────────────
  previewOuter: {
    height: 220,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    overflow: 'hidden',
    ...shadows.CARD,
  },
  previewWeb: { flex: 1, backgroundColor: colors.SURFACE },
  previewOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: spacing.SM,
  },
  expandBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.PILL,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullPreviewModal: {
    flex: 1,
    backgroundColor: colors.BG,
    paddingTop: 48,
  },
  fullPreviewTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.MD,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  fullPreviewTitle: {
    fontSize: typography.TITLE,
    fontWeight: '600',
    color: colors.INK,
  },
  fullPreviewClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullPreviewWeb: {
    flex: 1,
    backgroundColor: colors.BG,
  },

  // ── Section labels ─────────────────────────
  groupLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.XS,
  },
  groupLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  seeAll: { fontSize: typography.CAPTION, fontWeight: '600', color: colors.PRIMARY },

  // ── Preset strip ───────────────────────────
  presetStrip: { gap: spacing.MD, paddingVertical: spacing.XS },
  presetCard: {
    width: 140,
    aspectRatio: 0.8,
    padding: spacing.MD,
    borderRadius: radii.CARD,
    borderWidth: 2,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  presetCardActive: { borderColor: colors.PRIMARY },
  presetThumbnail: {
    height: 96,
    borderRadius: 8,
    marginBottom: spacing.SM,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  presetThumbnailAccent: { width: '60%', height: 4, borderRadius: 2, marginBottom: spacing.SM, opacity: 0.7 },
  presetName: { fontSize: typography.CAPTION, fontWeight: '600', color: colors.INK_2 },
  presetNameActive: { color: colors.PRIMARY },
  presetSubtitle: { fontSize: typography.MICRO, color: colors.INK_3, marginTop: 2 },
  presetCheck: {
    position: 'absolute',
    top: spacing.SM,
    right: spacing.SM,
    width: 20,
    height: 20,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customBadge: {
    position: 'absolute',
    top: spacing.SM,
    left: spacing.SM,
    width: 16,
    height: 16,
    borderRadius: radii.PILL,
    backgroundColor: `${colors.PRIMARY}1A`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savePresetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS,
    borderRadius: radii.PILL,
    backgroundColor: `${colors.PRIMARY}0D`,
  },
  savePresetText: { fontSize: typography.MICRO, fontWeight: '600', color: colors.PRIMARY },

  // ── Accordion ──────────────────────────────
  accordionWrap: { gap: spacing.SM },
  accordion: {
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    paddingHorizontal: spacing.BASE,
    height: 52,
  },
  accordionLabel: { flex: 1, fontSize: typography.CAPTION, fontWeight: '600', color: colors.INK },
  accordionBody: {
    paddingHorizontal: spacing.BASE,
    paddingBottom: spacing.BASE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
  },
  rowGroup: { gap: spacing.XS, marginTop: spacing.SM },

  // ── Override rows ──────────────────────────
  overrideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.SM,
  },
  overrideLabel: { fontSize: typography.BODY, color: colors.INK_2, flex: 1 },
  overrideValue: { fontSize: typography.CAPTION, fontWeight: '600', color: colors.INK },
  colorValue: { flexDirection: 'row', alignItems: 'center', gap: spacing.SM },
  colorDot: { width: 18, height: 18, borderRadius: radii.PILL, borderWidth: 1, borderColor: colors.BORDER },

  // ── Segment control ─────────────────────────
  segmentRow: { paddingVertical: spacing.SM, gap: spacing.SM },
  segmentControl: {
    flexDirection: 'row',
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    overflow: 'hidden',
  },
  segmentOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: colors.BG,
  },
  segmentOptionActive: { backgroundColor: colors.PRIMARY },
  segmentOptionText: { fontSize: typography.MICRO, fontWeight: '600', color: colors.INK_2 },
  segmentOptionTextActive: { color: colors.SURFACE },

  // ── Border grid ────────────────────────────
  segmentRowVertLabel: { paddingVertical: spacing.SM, gap: spacing.SM },
  borderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.SM,
  },
  borderOption: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.SM,
    borderRadius: radii.CARD,
    borderWidth: 1.5,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    minWidth: 60,
    gap: 4,
  },
  borderOptionActive: { borderColor: colors.PRIMARY, backgroundColor: `${colors.PRIMARY}0D` },
  borderOptionIcon: { fontSize: 18 },
  borderOptionText: { fontSize: typography.MICRO, fontWeight: '600', color: colors.INK_2 },
  borderOptionTextActive: { color: colors.PRIMARY },

  // ── Text edit ──────────────────────────────
  textEditRow: { paddingVertical: spacing.SM, gap: spacing.XS },
  textEditInput: {
    height: 44,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    fontSize: typography.BODY,
    color: colors.INK,
  },

  // ── Modal shared ───────────────────────────
  modalWrapper: { flex: 1, justifyContent: 'flex-end' },
  modalDim: { backgroundColor: 'rgba(15, 18, 34, 0.50)' },

  // ── Color picker modal ─────────────────────
  colorModalCard: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    padding: spacing.LG,
    paddingBottom: spacing.XXL,
    ...shadows.SHEET,
  },
  colorPreviewSwatch: {
    height: 52,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    marginBottom: spacing.MD,
  },
  pickerLabel: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.XS,
  },
  hueBar: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: spacing.MD,
  },
  hueChip: {
    flex: 1,
    height: 30,
    borderRadius: 6,
  },
  shadeBar: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: spacing.MD,
  },
  shadeChip: {
    flex: 1,
    height: 30,
    borderRadius: 6,
  },
  chipActive: {
    borderWidth: 2.5,
    borderColor: colors.SURFACE,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.35,
    shadowRadius: 2,
    elevation: 3,
  },
  chipBordered: { borderWidth: 1, borderColor: colors.BORDER },
  hexInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    paddingHorizontal: spacing.MD,
    marginBottom: spacing.MD,
    gap: spacing.XS,
  },
  hexPrefix: { fontSize: typography.BODY, fontWeight: '700', color: colors.INK_3 },
  hexInput: { flex: 1, fontSize: typography.BODY, fontWeight: '600', color: colors.INK, letterSpacing: 1 },
  hexPreviewDot: {
    width: 24,
    height: 24,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
  },
  swatchRow: { flexDirection: 'row', gap: spacing.SM, marginBottom: spacing.MD },
  swatchGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.SM, marginBottom: spacing.LG },
  swatchItem: { width: 32, height: 32, borderRadius: 8 },
  swatchSelected: { borderWidth: 3, borderColor: colors.PRIMARY },
  swatchBordered: { borderWidth: 1, borderColor: colors.BORDER },

  // ── Font picker modal ──────────────────────
  fontModalCard: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    height: '78%',
    ...shadows.SHEET,
  },
  fontModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.LG,
    paddingBottom: spacing.MD,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSearchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    height: 44,
    marginHorizontal: spacing.LG,
    marginBottom: spacing.MD,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
  },
  fontSearchInput: { flex: 1, fontSize: typography.BODY, color: colors.INK },
  fontList: { flex: 1 },
  fontCategory: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.LG,
    paddingTop: spacing.MD,
    paddingBottom: spacing.XS,
    backgroundColor: colors.BG,
  },
  fontItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.LG,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
  },
  fontItemSelected: { backgroundColor: `${colors.PRIMARY}0A` },
  fontItemText: { fontSize: typography.BODY, color: colors.INK_2 },
  fontItemTextSelected: { color: colors.PRIMARY, fontWeight: '600' },

  // ── Save preset modal ──────────────────────
  modalTitle: { fontSize: 20, fontWeight: '700', color: colors.INK, marginBottom: spacing.XS },
  modalSubtitle: { fontSize: typography.CAPTION, color: colors.INK_3, marginBottom: spacing.BASE },
  modalInput: {
    height: 50,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    fontSize: typography.BODY,
    color: colors.INK,
    marginBottom: spacing.LG,
  },
  modalActions: { flexDirection: 'row', gap: spacing.MD },
  modalCancelButton: {
    flex: 1,
    height: 44,
    borderRadius: radii.BUTTON,
    borderWidth: 1,
    borderColor: colors.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { fontSize: typography.BODY, fontWeight: '600', color: colors.INK_2 },
  modalSaveButton: {
    flex: 1,
    height: 44,
    borderRadius: radii.BUTTON,
    backgroundColor: colors.PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.XS,
  },
  modalSaveText: { fontSize: typography.BODY, fontWeight: '600', color: colors.SURFACE },
  modalButtonDisabled: { opacity: 0.45 },
});
