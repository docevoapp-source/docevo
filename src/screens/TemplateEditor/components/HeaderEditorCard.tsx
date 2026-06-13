import React, { useCallback, useMemo } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../../theme/tokens';
import type { TemplateSection, TemplateField } from '../../../types';

type HeaderLayout = 'centered' | 'left-aligned' | 'minimal' | 'monogram' | 'banner';

interface LayoutPreset {
  key: HeaderLayout;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

const LAYOUT_PRESETS: LayoutPreset[] = [
  { key: 'centered', label: 'Centered', icon: 'albums-outline' },
  { key: 'left-aligned', label: 'Left', icon: 'reorder-two-outline' },
  { key: 'monogram', label: 'Monogram', icon: 'ellipse-outline' },
  { key: 'minimal', label: 'Minimal', icon: 'remove-outline' },
  { key: 'banner', label: 'Banner', icon: 'flag-outline' },
];

interface HeaderEditorCardProps {
  section: TemplateSection;
  onUpdateTagline: (sectionId: string, value: string) => void;
  onUploadLogo: (sectionId: string) => void;
  onUpdateLayout: (sectionId: string, layout: HeaderLayout) => void;
  onToggleVisibility: (sectionId: string) => void;
  onStylePress?: (sectionId: string) => void;
  onUpdateTypeOption?: (sectionId: string, key: string, value: unknown) => void;
}

const getTaglineField = (section: TemplateSection): TemplateField | undefined =>
  section.fields.find((f) => {
    const lower = f.label.toLowerCase();
    return lower === 'tagline' || lower === 'subtitle' || lower === 'subheading';
  });

const getLogoField = (section: TemplateSection): TemplateField | undefined =>
  section.fields.find((f) => {
    const lower = f.label.toLowerCase();
    return lower === 'logo' || lower === 'logo image';
  });

const getLayout = (section: TemplateSection): HeaderLayout =>
  (section.typeOptions?.headerLayout as HeaderLayout) ?? 'centered';

const MiniPreview = ({ layout, logoUri }: { layout: HeaderLayout; logoUri: string | null }) => {
  const hasLogo = !!logoUri;

  switch (layout) {
    case 'left-aligned':
      return (
        <View style={miniStyles.container}>
          <View style={miniStyles.leftRow}>
            <View style={[miniStyles.logoCircle, miniStyles.logoSmall]}>
              {hasLogo ? (
                <Image source={{ uri: logoUri }} style={miniStyles.logoImg} />
              ) : (
                <Ionicons name="business" size={12} color={colors.PRIMARY} />
              )}
            </View>
            <View style={miniStyles.leftText}>
              <View style={[miniStyles.line, { width: '70%', height: 5 }]} />
              <View style={[miniStyles.lineMuted, { width: '50%', marginTop: 3 }]} />
            </View>
          </View>
          <View style={miniStyles.divider} />
          <View style={[miniStyles.line, { width: '40%', alignSelf: 'flex-start', marginTop: 4 }]} />
        </View>
      );
    case 'monogram':
      return (
        <View style={miniStyles.container}>
          <View style={[miniStyles.logoCircle, miniStyles.logoCentered, { borderWidth: 1.5 }]}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: colors.PRIMARY }}>VP</Text>
          </View>
          <View style={[miniStyles.line, { width: '55%', alignSelf: 'center', marginTop: 4 }]} />
          <View style={[miniStyles.lineMuted, { width: '40%', alignSelf: 'center', marginTop: 3 }]} />
          <View style={miniStyles.divider} />
        </View>
      );
    case 'minimal':
      return (
        <View style={miniStyles.container}>
          <View style={[miniStyles.lineMuted, { width: '35%', alignSelf: 'center', height: 3 }]} />
          <View style={miniStyles.divider} />
          <View style={[miniStyles.line, { width: '45%', alignSelf: 'center', marginTop: 4 }]} />
          <View style={[miniStyles.lineMuted, { width: '30%', alignSelf: 'center', marginTop: 3 }]} />
        </View>
      );
    case 'banner':
      return (
        <View style={miniStyles.container}>
          <View style={miniStyles.bannerBg}>
            <View style={[miniStyles.lineWhite, { width: '60%' }]} />
            <View style={[miniStyles.lineWhiteMuted, { width: '40%', marginTop: 3 }]} />
          </View>
          <View style={[miniStyles.lineMuted, { width: '35%', alignSelf: 'center', marginTop: 4 }]} />
        </View>
      );
    case 'centered':
    default:
      return (
        <View style={miniStyles.container}>
          <View style={[miniStyles.logoCircle, miniStyles.logoCentered]}>
            {hasLogo ? (
              <Image source={{ uri: logoUri }} style={miniStyles.logoImg} />
            ) : (
              <Ionicons name="business" size={12} color={colors.PRIMARY} />
            )}
          </View>
          <View style={[miniStyles.line, { width: '55%', alignSelf: 'center', marginTop: 4 }]} />
          <View style={[miniStyles.lineMuted, { width: '40%', alignSelf: 'center', marginTop: 3 }]} />
          <View style={miniStyles.divider} />
          <View style={[miniStyles.line, { width: '45%', alignSelf: 'center', marginTop: 4 }]} />
        </View>
      );
  }
};

export const HeaderEditorCard = ({
  section,
  onUpdateTagline,
  onUploadLogo,
  onUpdateLayout,
  onToggleVisibility,
  onStylePress,
  onUpdateTypeOption,
}: HeaderEditorCardProps): React.JSX.Element => {
  const taglineField = useMemo(() => getTaglineField(section), [section]);
  const logoField = useMemo(() => getLogoField(section), [section]);
  const currentLayout = getLayout(section);
  const logoUri = logoField?.value || null;
  const hidden = !section.visible;

  const opts = section.typeOptions as Record<string, unknown> | undefined ?? {};
  const showOwner = opts.showOwner !== false;
  const showAddress = opts.showAddress !== false;
  const showContact = opts.showContact !== false;
  const showGst = opts.showGst !== false;

  const handleTaglineChange = useCallback(
    (text: string) => onUpdateTagline(section.id, text),
    [section.id, onUpdateTagline],
  );

  const handleToggleOption = useCallback(
    (key: string, value: boolean) => onUpdateTypeOption?.(section.id, key, value),
    [section.id, onUpdateTypeOption],
  );

  return (
    <View style={[styles.card, hidden && styles.cardHidden]}>
      {/* Card header */}
      <View style={styles.cardHeader}>
        <View style={styles.headerIconBox}>
          <Ionicons name="ribbon-outline" size={20} color={colors.SURFACE} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Document Header</Text>
          <Text style={styles.headerSubtitle}>Logo, name & contact info</Text>
        </View>
        <View style={styles.headerActions}>
          {onStylePress && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onStylePress(section.id)}
            >
              <Ionicons name="color-wand-outline" size={20} color={colors.PRIMARY} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onToggleVisibility(section.id)}
          >
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={hidden ? colors.PRIMARY : colors.INK_2}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Mini preview */}
      <View style={styles.previewWrap}>
        <MiniPreview layout={currentLayout} logoUri={logoUri} />
      </View>

      {/* Layout presets */}
      <Text style={styles.sectionLabel}>Layout</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.presetsRow}
      >
        {LAYOUT_PRESETS.map((preset) => {
          const active = preset.key === currentLayout;
          return (
            <TouchableOpacity
              key={preset.key}
              style={[styles.presetChip, active && styles.presetChipActive]}
              onPress={() => onUpdateLayout(section.id, preset.key)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={preset.icon}
                size={16}
                color={active ? colors.SURFACE : colors.INK_2}
              />
              <Text style={[styles.presetLabel, active && styles.presetLabelActive]}>
                {preset.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Logo upload */}
      <Text style={styles.sectionLabel}>Logo</Text>
      <TouchableOpacity
        style={styles.logoRow}
        onPress={() => onUploadLogo(section.id)}
        activeOpacity={0.7}
      >
        {logoUri ? (
          <Image source={{ uri: logoUri }} style={styles.logoThumb} />
        ) : (
          <View style={styles.logoPlaceholder}>
            <Ionicons name="image-outline" size={20} color={colors.INK_3} />
          </View>
        )}
        <View style={styles.logoInfo}>
          <Text style={styles.logoLabel}>
            {logoUri ? 'Change Logo' : 'Upload Logo'}
          </Text>
          <Text style={styles.logoHint}>
            {logoUri ? 'Tap to replace' : 'PNG or JPG, shown in header'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
      </TouchableOpacity>

      {/* Tagline */}
      <Text style={styles.sectionLabel}>Tagline</Text>
      <TextInput
        style={styles.taglineInput}
        value={taglineField?.value ?? ''}
        onChangeText={handleTaglineChange}
        placeholder="e.g. Crafting timeless stories"
        placeholderTextColor={colors.INK_3}
        returnKeyType="done"
      />

      {/* Info display toggles */}
      {onUpdateTypeOption && (
        <>
          <Text style={styles.sectionLabel}>Info Display</Text>
          <View style={styles.toggleGroup}>
            <InfoToggleRow label="Owner Name" value={showOwner} onToggle={(v) => handleToggleOption('showOwner', v)} />
            <InfoToggleRow label="Address" value={showAddress} onToggle={(v) => handleToggleOption('showAddress', v)} />
            <InfoToggleRow label="Phone / Email" value={showContact} onToggle={(v) => handleToggleOption('showContact', v)} />
            <InfoToggleRow label="GST Number" value={showGst} onToggle={(v) => handleToggleOption('showGst', v)} />
          </View>
        </>
      )}
    </View>
  );
};

const InfoToggleRow = ({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}): React.JSX.Element => (
  <View style={styles.toggleRow}>
    <Text style={styles.toggleLabel}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: colors.BORDER, true: `${colors.PRIMARY}55` }}
      thumbColor={value ? colors.PRIMARY : colors.INK_3}
    />
  </View>
);

const miniStyles = StyleSheet.create({
  container: {
    padding: spacing.MD,
    alignItems: 'stretch',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  leftText: {
    flex: 1,
  },
  logoCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: `${colors.PRIMARY}15`,
    borderColor: `${colors.PRIMARY}33`,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoSmall: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  logoCentered: {
    alignSelf: 'center',
  },
  logoImg: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  line: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.INK,
    opacity: 0.2,
  },
  lineMuted: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.INK_3,
    opacity: 0.15,
  },
  lineWhite: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    opacity: 0.9,
  },
  lineWhiteMuted: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
    opacity: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.PRIMARY,
    opacity: 0.2,
    marginTop: spacing.SM,
  },
  bannerBg: {
    backgroundColor: colors.PRIMARY,
    borderRadius: 4,
    padding: spacing.SM,
    alignItems: 'center',
  },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.PRIMARY,
    padding: sizes.CARD_PADDING,
    ...shadows.CARD,
  },
  cardHidden: {
    opacity: 0.6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    marginBottom: spacing.BASE,
  },
  headerIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.INK,
  },
  headerSubtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
  },
  actionButton: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },

  previewWrap: {
    backgroundColor: colors.BG,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    marginBottom: spacing.BASE,
    overflow: 'hidden',
  },

  sectionLabel: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_2,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.SM,
    marginTop: spacing.SM,
  },

  presetsRow: {
    gap: spacing.SM,
    paddingBottom: spacing.XS,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.SM,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  presetChipActive: {
    backgroundColor: colors.PRIMARY,
    borderColor: colors.PRIMARY,
  },
  presetLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
  },
  presetLabelActive: {
    color: colors.SURFACE,
  },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    paddingVertical: spacing.SM,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderStyle: 'dashed',
    marginBottom: spacing.XS,
  },
  logoThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.SURFACE_2,
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.SURFACE_2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInfo: {
    flex: 1,
  },
  logoLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },
  logoHint: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
    marginTop: 1,
  },

  taglineInput: {
    height: sizes.INPUT_HEIGHT,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    fontSize: typography.BODY,
    color: colors.INK,
  },

  toggleGroup: {
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.SM,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  toggleRowLast: {
    borderBottomWidth: 0,
  },
  toggleLabel: {
    fontSize: typography.BODY,
    color: colors.INK_2,
    flex: 1,
  },
});
