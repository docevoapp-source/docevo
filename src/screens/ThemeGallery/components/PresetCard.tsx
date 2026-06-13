// ──────────────────────────────────────────────
// ThemeGallery — Preset Card
// ──────────────────────────────────────────────
// A single 2-col grid cell rendered in the style
// of the Stitch design: accent bar + placeholder
// text lines + check badge, with name/selected
// label below.
// ──────────────────────────────────────────────

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radii, spacing, typography } from '../../../theme/tokens';
import type { ThemeTokens } from '../../../types';

interface PresetCardProps {
  presetId: string;
  name: string;
  tokens: ThemeTokens;
  selected: boolean;
  onPress: (presetId: string) => void;
  onLongPress?: (presetId: string) => void;
  isCustom?: boolean;
}

export const PresetCard = ({
  presetId,
  name,
  tokens,
  selected,
  onPress,
  onLongPress,
  isCustom = false,
}: PresetCardProps): React.JSX.Element => (
  <TouchableOpacity
    style={styles.cell}
    onPress={() => onPress(presetId)}
    onLongPress={onLongPress ? () => onLongPress(presetId) : undefined}
    activeOpacity={0.85}
    accessibilityRole="button"
    accessibilityState={{ selected }}
    accessibilityLabel={`${name} theme`}
  >
    <View
      style={[
        styles.card,
        selected && styles.cardSelected,
        { backgroundColor: tokens.bgPage },
      ]}
    >
      {/* Accent bar */}
      <View style={[styles.accentBar, { backgroundColor: tokens.primary }]} />

      {/* Placeholder text lines */}
      <View style={styles.linesGroup}>
        <View style={styles.line} />
        <View style={[styles.line, styles.lineMd]} />
        <View style={[styles.line, styles.lineSm]} />
      </View>

      {/* Accent dot row */}
      <View style={styles.dotRow}>
        <View style={[styles.dot, { backgroundColor: tokens.accent }]} />
        <View style={[styles.dot, { backgroundColor: `${tokens.primary}55` }]} />
      </View>

      {/* Spacer + check badge */}
      <View style={styles.badgeRow}>
        {isCustom && (
          <View style={styles.customBadge}>
            <Ionicons name="star" size={10} color={colors.PRIMARY} />
          </View>
        )}
        <View style={[styles.checkBadge, selected && styles.checkBadgeActive]}>
          {selected && (
            <Ionicons name="checkmark" size={16} color={colors.SURFACE} />
          )}
        </View>
      </View>
    </View>

    <View style={styles.nameRow}>
      <Text
        style={[styles.name, selected && styles.nameSelected]}
        numberOfLines={1}
      >
        {name}
      </Text>
      {selected
        ? <Text style={styles.selectedLabel}>Selected</Text>
        : isCustom
        ? <Text style={styles.customLabel}>Custom</Text>
        : null}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  cell: {
    width: '48%',
    marginBottom: spacing.BASE,
  },
  card: {
    aspectRatio: 0.75,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C4C5D8',
    padding: spacing.BASE,
    overflow: 'hidden',
    flexDirection: 'column',
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: colors.PRIMARY,
  },
  accentBar: {
    height: 8,
    width: 48,
    borderRadius: radii.PILL,
    marginBottom: 16,
  },
  linesGroup: {
    gap: 6,
  },
  line: {
    height: 4,
    width: '100%',
    borderRadius: radii.PILL,
    backgroundColor: '#EDEEF0',
  },
  lineMd: {
    width: '83%',
  },
  lineSm: {
    width: '67%',
  },
  dotRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.XS,
  },
  customBadge: {
    width: 20,
    height: 20,
    borderRadius: radii.PILL,
    backgroundColor: `${colors.PRIMARY}1A`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    width: 32,
    height: 32,
    borderRadius: radii.PILL,
    backgroundColor: '#EDEEF0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadgeActive: {
    backgroundColor: colors.PRIMARY,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.SM,
    paddingHorizontal: 4,
  },
  name: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
    flexShrink: 1,
  },
  nameSelected: {
    color: colors.INK,
  },
  selectedLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  customLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_3,
  },
});
