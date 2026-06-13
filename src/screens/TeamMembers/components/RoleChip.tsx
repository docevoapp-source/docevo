import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { typography, radii, spacing } from '../../../theme/tokens';

export type TeamRole = 'Owner' | 'Admin' | 'Editor' | 'Viewer';

// Role tint colors derived from the Stitch HTML palette:
// Owner -> primary (#003FD7), Admin -> primary-container (#2F5AF3),
// Editor -> status-final green (#22C55E), Viewer -> ink-subtle (#64748B).
const ROLE_TINTS: Record<TeamRole, { fg: string; bg: string }> = {
  Owner: { fg: '#003FD7', bg: '#DDE1FF' }, // primary on primary-fixed
  Admin: { fg: '#2F5AF3', bg: '#E8EDFE' }, // primary-container tinted
  Editor: { fg: '#15803D', bg: '#DCFCE7' }, // status-final green tinted
  Viewer: { fg: '#64748B', bg: '#E2E8F0' }, // ink-subtle on status-draft
};

interface RoleChipProps {
  role: TeamRole;
}

export const RoleChip = ({ role }: RoleChipProps) => {
  const tint = ROLE_TINTS[role];
  return (
    <View style={[styles.chip, { backgroundColor: tint.bg }]}>
      <Text style={[styles.text, { color: tint.fg }]}>{role}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.SM,
    paddingVertical: 3,
    borderRadius: radii.PILL,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
