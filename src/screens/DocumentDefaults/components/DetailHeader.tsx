import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, sizes, typography, radii } from '../../../theme/tokens';

interface DetailHeaderProps {
  title: string;
  onBack: () => void;
  actionLabel?: string;
  onActionPress?: () => void;
}

export const DetailHeader = ({
  title,
  onBack,
  actionLabel,
  onActionPress,
}: DetailHeaderProps) => (
  <View style={styles.container}>
    <View style={styles.left}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBack}
        activeOpacity={0.7}
        accessibilityLabel="Go back"
        accessibilityRole="button"
      >
        <Ionicons name="arrow-back" size={24} color={colors.INK} />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </View>

    {actionLabel != null && (
      <TouchableOpacity
        onPress={onActionPress}
        activeOpacity={0.7}
        style={styles.action}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
      >
        <Text style={styles.actionText}>{actionLabel}</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    height: sizes.APP_BAR_HEIGHT,
    backgroundColor: colors.BG,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.SM,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.SM,
  },
  title: {
    flex: 1,
    fontSize: 20, // headline-sm per HTML design
    fontWeight: '600',
    color: colors.PRIMARY,
    letterSpacing: -0.2,
  },
  action: {
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.SM,
    borderRadius: 8,
  },
  actionText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
    letterSpacing: 0.1,
  },
});
