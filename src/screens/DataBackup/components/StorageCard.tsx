import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { colors, typography, spacing, radii, shadows, sizes } from '../../../theme/tokens';

interface StorageCardProps {
  usedLabel: string;
  unitLabel: string;
  totalLabel: string;
  usedDetail: string;
  totalDetail: string;
  percentUsed: number;
}

export const StorageCard = ({
  usedLabel,
  unitLabel,
  totalLabel,
  usedDetail,
  totalDetail,
  percentUsed,
}: StorageCardProps) => {
  const clamped = Math.max(0, Math.min(100, percentUsed));

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.amountBlock}>
          <Text style={styles.eyebrow}>CLOUD STORAGE</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amount}>{usedLabel} </Text>
            <Text style={styles.unit}>{unitLabel}</Text>
          </View>
        </View>
        <Text style={styles.percent}>{clamped}% Used</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clamped}%` }]} />
      </View>

      <View style={styles.legendRow}>
        <Text style={styles.legend}>Used: {usedDetail}</Text>
        <Text style={styles.legend}>Total: {totalDetail}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    ...shadows.CARD,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.BASE,
  },
  amountBlock: {
    flex: 1,
  },
  eyebrow: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: colors.INK_3,
    marginBottom: spacing.XS,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  amount: {
    fontSize: typography.KPI,
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: -0.5,
  },
  unit: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
  },
  percent: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE_2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.SM,
  },
  legend: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
  },
});
