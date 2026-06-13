import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, radii } from '../../theme/tokens';
import type { DocumentStatus } from '../../types';

interface StatusChipProps {
  status: DocumentStatus;
}

const STATUS_COLORS: Record<DocumentStatus, string> = {
  draft: colors.STATUS_DRAFT,
  final: colors.STATUS_FINAL,
  shared: colors.STATUS_SHARED,
  signed: colors.STATUS_SIGNED,
};

export const StatusChip = ({ status }: StatusChipProps) => {
  const color = STATUS_COLORS[status];

  return (
    <View style={[styles.chip, { backgroundColor: color + '1F' }]}>
      <Text style={[styles.label, { color }]}>
        {status.toUpperCase()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radii.PILL,
  },
  label: {
    fontSize: typography.MICRO,
    fontWeight: '600',
  },
});
