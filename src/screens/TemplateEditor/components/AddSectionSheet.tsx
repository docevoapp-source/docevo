import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../../theme/tokens';
import type { ComponentType, ComponentPreset, SectionBlockType, ComponentCategory } from '../../../types';
import { getComponentTypes, getComponentPresets } from '../../../services/database';
import { useTenantContext } from '../../../context/TenantContext';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const CATEGORY_ORDER: ComponentCategory[] = ['structure', 'data', 'content', 'media', 'decoration'];

const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  structure: 'Structure',
  data: 'Data',
  content: 'Content',
  media: 'Media',
  decoration: 'Decoration',
};

interface AddSectionSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: SectionBlockType, presetId: string) => void;
}

export const AddSectionSheet = ({
  visible,
  onClose,
  onSelect,
}: AddSectionSheetProps): React.JSX.Element => {
  const { tenantId } = useTenantContext();
  const [step, setStep] = useState<'type' | 'preset'>('type');
  const [types, setTypes] = useState<ComponentType[]>([]);
  const [selectedType, setSelectedType] = useState<ComponentType | null>(null);
  const [presets, setPresets] = useState<ComponentPreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPresets, setLoadingPresets] = useState(false);

  useEffect(() => {
    if (!visible) {
      setStep('type');
      setSelectedType(null);
      setPresets([]);
      return;
    }
    setLoading(true);
    getComponentTypes()
      .then(setTypes)
      .catch(() => setTypes([]))
      .finally(() => setLoading(false));
  }, [visible]);

  const handlePickType = useCallback(
    (ct: ComponentType) => {
      setSelectedType(ct);
      setStep('preset');
      setLoadingPresets(true);
      getComponentPresets(ct.id, tenantId)
        .then(setPresets)
        .catch(() => setPresets([]))
        .finally(() => setLoadingPresets(false));
    },
    [tenantId]
  );

  const handlePickPreset = useCallback(
    (preset: ComponentPreset) => {
      if (!selectedType) return;
      onSelect(selectedType.id as SectionBlockType, preset.id);
    },
    [selectedType, onSelect]
  );

  const handleBack = useCallback(() => {
    setStep('type');
    setSelectedType(null);
    setPresets([]);
  }, []);

  const grouped = CATEGORY_ORDER
    .map((cat) => ({
      category: cat,
      label: CATEGORY_LABELS[cat],
      items: types.filter((t) => t.category === cat),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />

          {step === 'type' ? (
            <>
              <Text style={styles.title}>Add Block</Text>
              <Text style={styles.subtitle}>Choose a component type</Text>

              {loading ? (
                <ActivityIndicator size="small" color={colors.PRIMARY} style={styles.loader} />
              ) : (
                <ScrollView
                  style={styles.scrollArea}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  {grouped.map((group) => (
                    <View key={group.category} style={styles.categoryGroup}>
                      <Text style={styles.categoryLabel}>{group.label}</Text>
                      <View style={styles.list}>
                        {group.items.map((ct) => (
                          <TouchableOpacity
                            key={ct.id}
                            style={styles.row}
                            onPress={() => handlePickType(ct)}
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityLabel={`Add ${ct.label} block`}
                          >
                            <View style={styles.iconBox}>
                              <Ionicons name={ct.icon as IoniconsName} size={20} color={colors.PRIMARY} />
                            </View>
                            <View style={styles.rowText}>
                              <Text style={styles.rowLabel}>{ct.label}</Text>
                              <Text style={styles.rowDescription}>{ct.description}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  ))}
                </ScrollView>
              )}
            </>
          ) : (
            <>
              <View style={styles.presetHeader}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={handleBack}
                  accessibilityRole="button"
                  accessibilityLabel="Back to types"
                >
                  <Ionicons name="arrow-back" size={22} color={colors.INK_2} />
                </TouchableOpacity>
                <View style={styles.presetHeaderText}>
                  <Text style={styles.title}>{selectedType?.label ?? 'Preset'}</Text>
                  <Text style={styles.subtitle}>Choose a style preset</Text>
                </View>
              </View>

              {loadingPresets ? (
                <ActivityIndicator size="small" color={colors.PRIMARY} style={styles.loader} />
              ) : presets.length === 0 ? (
                <View style={styles.emptyPresets}>
                  <Text style={styles.emptyText}>No presets available</Text>
                  <TouchableOpacity
                    style={styles.useDefaultButton}
                    onPress={() => {
                      if (selectedType) {
                        onSelect(selectedType.id as SectionBlockType, selectedType.defaultPresetId);
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.useDefaultLabel}>Use Default</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <ScrollView
                  style={styles.scrollArea}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  {presets.filter((p) => p.tenantId === null).length > 0 && (
                    <View style={styles.presetSection}>
                      <Text style={styles.presetSectionLabel}>System</Text>
                      <View style={styles.presetGrid}>
                        {presets
                          .filter((p) => p.tenantId === null)
                          .map((p) => (
                            <PresetCard key={p.id} preset={p} onPress={handlePickPreset} />
                          ))}
                      </View>
                    </View>
                  )}
                  {presets.filter((p) => p.tenantId !== null).length > 0 && (
                    <View style={styles.presetSection}>
                      <Text style={styles.presetSectionLabel}>My Presets</Text>
                      <View style={styles.presetGrid}>
                        {presets
                          .filter((p) => p.tenantId !== null)
                          .map((p) => (
                            <PresetCard key={p.id} preset={p} onPress={handlePickPreset} />
                          ))}
                      </View>
                    </View>
                  )}
                </ScrollView>
              )}
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const PresetCard = ({
  preset,
  onPress,
}: {
  preset: ComponentPreset;
  onPress: (p: ComponentPreset) => void;
}): React.JSX.Element => {
  const bgColor = preset.styleJson.backgroundColor ?? colors.SURFACE_2;
  const accent = preset.styleJson.accentColor ?? colors.PRIMARY;

  return (
    <TouchableOpacity
      style={styles.presetCard}
      onPress={() => onPress(preset)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${preset.name} preset`}
    >
      <View style={[styles.presetThumbnail, { backgroundColor: `${accent}20` }]}>
        <View style={[styles.presetAccentBar, { backgroundColor: accent }]} />
        {preset.isDefault && (
          <View style={styles.defaultBadge}>
            <Ionicons name="checkmark" size={10} color={colors.SURFACE} />
          </View>
        )}
      </View>
      <Text style={styles.presetCardName} numberOfLines={1}>{preset.name}</Text>
      <Text style={styles.presetCardDesc} numberOfLines={1}>{preset.description || preset.layout}</Text>
    </TouchableOpacity>
  );
};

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
    maxHeight: '80%',
    ...shadows.SHEET,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE_2,
    marginBottom: spacing.BASE,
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
    marginBottom: spacing.BASE,
  },
  scrollArea: {
    maxHeight: 400,
  },
  loader: {
    marginVertical: spacing.XL,
  },
  categoryGroup: {
    marginBottom: spacing.LG,
  },
  categoryLabel: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.SM,
  },
  list: {
    gap: spacing.SM,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    paddingVertical: spacing.MD,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  iconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },
  rowDescription: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    marginTop: 2,
  },
  presetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.MD,
  },
  backButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetHeaderText: {
    flex: 1,
  },
  presetSection: {
    marginBottom: spacing.LG,
  },
  presetSectionLabel: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.SM,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.MD,
  },
  presetCard: {
    width: '47%',
    padding: spacing.MD,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  presetThumbnail: {
    height: 64,
    borderRadius: 8,
    marginBottom: spacing.SM,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  presetAccentBar: {
    width: '50%',
    height: 4,
    borderRadius: 2,
    marginBottom: spacing.SM,
    opacity: 0.7,
  },
  defaultBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetCardName: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK,
  },
  presetCardDesc: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
    marginTop: 2,
  },
  emptyPresets: {
    alignItems: 'center',
    paddingVertical: spacing.XL,
    gap: spacing.BASE,
  },
  emptyText: {
    fontSize: typography.BODY,
    color: colors.INK_3,
  },
  useDefaultButton: {
    height: sizes.TOUCH_TARGET,
    paddingHorizontal: spacing.LG,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  useDefaultLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
