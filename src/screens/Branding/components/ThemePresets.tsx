import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { colors, spacing, radii, typography, shadows } from '../../../theme/tokens';

export interface ThemePreset {
  key: string;
  name: string;
  /** Card background — literal value from the HTML design swatches. */
  cardBg: string;
  /** Placeholder line color inside the preview card. */
  lineColor: string;
  /** Accent dot / document primary color. */
  accent: string;
  /** Label text color (depends on light/dark card). */
  labelColor: string;
}

interface ThemePresetsProps {
  presets: ThemePreset[];
  selectedKey: string;
  onSelect: (preset: ThemePreset) => void;
}

const ThemeCard = ({
  preset,
  selected,
  onPress,
}: {
  preset: ThemePreset;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    style={[
      styles.card,
      { backgroundColor: preset.cardBg },
      selected
        ? styles.cardSelected
        : { borderWidth: 1, borderColor: colors.BORDER },
    ]}
    activeOpacity={0.85}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`${preset.name} theme`}
    accessibilityState={{ selected }}
  >
    <View style={styles.lines}>
      <View style={[styles.line, { backgroundColor: preset.lineColor }]} />
      <View
        style={[styles.line, styles.lineShort, { backgroundColor: preset.lineColor }]}
      />
    </View>
    <View style={styles.cardFooter}>
      <View style={[styles.accentDot, { backgroundColor: preset.accent }]} />
      <Text style={[styles.cardLabel, { color: preset.labelColor }]}>
        {preset.name}
      </Text>
    </View>
  </TouchableOpacity>
);

export const ThemePresets = ({
  presets,
  selectedKey,
  onSelect,
}: ThemePresetsProps) => (
  <View style={styles.wrap}>
    <Text style={styles.heading}>Default theme</Text>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {presets.map((preset) => (
        <ThemeCard
          key={preset.key}
          preset={preset}
          selected={preset.key === selectedKey}
          onPress={() => onSelect(preset)}
        />
      ))}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: -spacing.SCREEN_GUTTER,
  },
  heading: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.BASE,
    marginHorizontal: spacing.SCREEN_GUTTER,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    gap: spacing.BASE,
    paddingVertical: spacing.XS,
  },
  card: {
    width: 128,
    height: 170, // 3:4 aspect of the 128 wide card (~170)
    borderRadius: radii.INPUT,
    padding: spacing.MD,
    justifyContent: 'space-between',
    ...shadows.CARD,
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: colors.PRIMARY,
  },
  lines: {
    gap: spacing.XS,
  },
  line: {
    height: 8,
    width: '100%',
    borderRadius: radii.PILL,
  },
  lineShort: {
    width: '75%',
  },
  cardFooter: {
    alignItems: 'center',
  },
  accentDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginBottom: spacing.SM,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
