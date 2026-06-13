import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing } from '../../../theme/tokens';
import { RoleChip, TeamRole } from './RoleChip';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: TeamRole;
  pending?: boolean;
}

interface MemberRowProps {
  member: TeamMember;
  onPress: () => void;
}

export const MemberRow = ({ member, onPress }: MemberRowProps) => (
  <TouchableOpacity
    style={styles.row}
    activeOpacity={0.6}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`${member.name}, ${member.role}`}
  >
    <View style={[styles.avatar, member.pending && styles.avatarPending]}>
      <Text style={[styles.avatarText, member.pending && styles.avatarTextPending]}>
        {member.initials}
      </Text>
    </View>

    <View style={styles.info}>
      <View style={styles.nameRow}>
        <Text style={styles.name} numberOfLines={1}>
          {member.name}
        </Text>
        {member.pending && (
          <View style={styles.pendingChip}>
            <Text style={styles.pendingChipText}>Pending</Text>
          </View>
        )}
      </View>
      <Text style={styles.email} numberOfLines={1}>
        {member.email}
      </Text>
    </View>

    <RoleChip role={member.role} />

    <Ionicons
      name="chevron-forward"
      size={18}
      color={colors.INK_3}
      style={styles.chevron}
    />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.MD,
    minHeight: 64,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.MD,
  },
  avatarPending: {
    backgroundColor: colors.SURFACE_2,
  },
  avatarText: {
    fontSize: typography.BODY,
    fontWeight: '700',
    color: colors.SURFACE,
  },
  avatarTextPending: {
    color: colors.INK_3,
  },
  info: {
    flex: 1,
    marginRight: spacing.SM,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flexShrink: 1,
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },
  pendingChip: {
    backgroundColor: '#FFF3E0', // warning tint from settings palette
    paddingHorizontal: spacing.SM,
    paddingVertical: 1,
    borderRadius: 999,
    marginLeft: spacing.SM,
  },
  pendingChipText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.WARNING,
  },
  email: {
    fontSize: typography.CAPTION,
    color: colors.INK_2,
    marginTop: 2,
  },
  chevron: {
    marginLeft: spacing.SM,
  },
});
