// ──────────────────────────────────────────────
// DocCraft — TP-03 Theme Gallery
// ──────────────────────────────────────────────

import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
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
import type { RootStackParamList } from '../../types';
import { THEME_PRESETS, DEFAULT_PRESET_ID } from '../../theme/presets';
import { useCustomThemePresets } from '../../hooks/useCustomThemePresets';
import { useTenantContext } from '../../context/TenantContext';
import { PresetCard } from './components/PresetCard';

type ThemeGalleryRoute = RouteProp<RootStackParamList, 'ThemeGallery'>;

interface PresetEntry {
  id: string;
  name: string;
}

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

const ALL_SYSTEM_ENTRIES: PresetEntry[] = Object.keys(THEME_PRESETS).map((id) => ({
  id,
  name: PRESET_NAMES[id] ?? id,
}));

const ThemeGalleryScreen = (): React.JSX.Element => {
  const navigation = useNavigation() as any;
  const route = useRoute<ThemeGalleryRoute>();
  const context = route.params?.context ?? 'branding';
  const { tenantId } = useTenantContext();
  const { presets: customPresets, removePreset } = useCustomThemePresets(tenantId);

  const [selectedId, setSelectedId] = useState<string>(DEFAULT_PRESET_ID);
  const [query, setQuery] = useState('');

  // ── Filtered lists ────────────────────────
  const filteredSystem = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_SYSTEM_ENTRIES;
    return ALL_SYSTEM_ENTRIES.filter((e) => e.name.toLowerCase().includes(q));
  }, [query]);

  const filteredCustom = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = customPresets.filter((cp) => !cp.deletedAt);
    if (!q) return active;
    return active.filter((cp) => cp.name.toLowerCase().includes(q));
  }, [query, customPresets]);

  const hasCustom = customPresets.filter((cp) => !cp.deletedAt).length > 0;
  const noResults = filteredSystem.length === 0 && filteredCustom.length === 0;

  // ── Handlers ──────────────────────────────
  const handleSelect = useCallback((presetId: string) => {
    setSelectedId(presetId);
  }, []);

  const handleLongPressCustom = useCallback((presetId: string) => {
    const cp = customPresets.find((p) => p.id === presetId);
    if (!cp) return;
    Alert.alert('Delete Preset', `Remove "${cp.name}" from your presets?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removePreset(presetId);
          if (selectedId === presetId) setSelectedId(DEFAULT_PRESET_ID);
        },
      },
    ]);
  }, [customPresets, removePreset, selectedId]);

  const handleApply = useCallback(() => {
    navigation.navigate({
      name: route.name,
      params: { ...(route.params ?? {}), presetId: selectedId, context },
      merge: true,
    });
    navigation.goBack();
  }, [navigation, route.name, route.params, selectedId, context]);

  // ── Selected name for bottom bar ──────────
  const selectedName = useMemo(() => {
    if (PRESET_NAMES[selectedId]) return PRESET_NAMES[selectedId];
    return customPresets.find((cp) => cp.id === selectedId)?.name ?? 'Theme';
  }, [selectedId, customPresets]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Top Bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color={colors.INK} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Theme Gallery</Text>
        <View style={styles.iconButton} />
      </View>

      {/* ── Search bar ── */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={colors.INK_3} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search themes…"
          placeholderTextColor={colors.INK_3}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close-circle" size={18} color={colors.INK_3} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* No results */}
        {noResults && (
          <View style={styles.emptyWrap}>
            <Ionicons name="color-palette-outline" size={48} color={colors.BORDER} />
            <Text style={styles.emptyText}>No themes match "{query}"</Text>
          </View>
        )}

        {/* ── Custom presets section ── */}
        {filteredCustom.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Your Presets</Text>
              <Text style={styles.sectionHint}>Long-press to delete</Text>
            </View>
            <View style={styles.grid}>
              {filteredCustom.map((cp) => (
                <PresetCard
                  key={cp.id}
                  presetId={cp.id}
                  name={cp.name}
                  tokens={cp.tokensJson}
                  selected={cp.id === selectedId}
                  onPress={handleSelect}
                  onLongPress={handleLongPressCustom}
                  isCustom
                />
              ))}
            </View>
          </>
        )}

        {/* ── System presets section ── */}
        {filteredSystem.length > 0 && (
          <>
            {hasCustom && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>Built-in</Text>
                <Text style={styles.sectionCount}>{filteredSystem.length} themes</Text>
              </View>
            )}
            <View style={styles.grid}>
              {filteredSystem.map((entry) => (
                <PresetCard
                  key={entry.id}
                  presetId={entry.id}
                  name={entry.name}
                  tokens={THEME_PRESETS[entry.id]}
                  selected={entry.id === selectedId}
                  onPress={handleSelect}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* ── Sticky bottom bar ── */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={handleApply}
          activeOpacity={0.85}
          accessibilityLabel="Apply theme"
          accessibilityRole="button"
        >
          <Text style={styles.applyLabel}>Apply {selectedName}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ThemeGalleryScreen;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  flex: { flex: 1 },
  topBar: {
    height: sizes.APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SM,
    backgroundColor: colors.BG,
  },
  iconButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: typography.TITLE,
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: -0.3,
  },
  // ── Search ────────────────────────────────
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    height: 48,
    marginHorizontal: spacing.SCREEN_GUTTER,
    marginBottom: spacing.MD,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.BODY,
    color: colors.INK,
  },
  // ── Content ───────────────────────────────
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingBottom: spacing.XL,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.MD,
    marginTop: spacing.XS,
  },
  sectionLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sectionHint: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
  },
  sectionCount: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.BASE,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: spacing.XL,
    gap: spacing.MD,
  },
  emptyText: {
    fontSize: typography.BODY,
    color: colors.INK_3,
    textAlign: 'center',
  },
  // ── Bottom bar ─────────────────────────────
  bottomBar: {
    padding: spacing.BASE,
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    ...shadows.SHEET,
  },
  applyButton: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
