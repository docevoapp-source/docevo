import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, typography } from '../../../theme/tokens';

interface FeatureRowProps {
  label: string;
  /** Filled check (highlighted plan) vs outline check */
  filled?: boolean;
}

export const FeatureRow = ({ label, filled = false }: FeatureRowProps) => (
  <View style={styles.row}>
    <Ionicons
      name={filled ? 'checkmark-circle' : 'checkmark-circle-outline'}
      size={20}
      color={colors.STATUS_FINAL}
    />
    <Text style={styles.label}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    marginBottom: spacing.BASE,
  },
  label: {
    flex: 1,
    fontSize: 14,
    color: colors.INK,
  },
});
