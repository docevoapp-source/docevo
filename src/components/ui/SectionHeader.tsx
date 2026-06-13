import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme/tokens';

interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
  count?: number;
}

export const SectionHeader = ({ title, action, count }: SectionHeaderProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {title.toUpperCase()}
        {count != null && (
          <Text style={styles.count}> ({count})</Text>
        )}
      </Text>
      {action && (
        <TouchableOpacity onPress={action.onPress} hitSlop={8}>
          <Text style={styles.action}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.BASE,
    paddingTop: spacing.LG,
    paddingBottom: spacing.SM,
  },
  title: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 0.5,
  },
  count: {
    fontWeight: '400',
  },
  action: {
    fontSize: typography.CAPTION,
    color: colors.PRIMARY,
    fontWeight: '500',
  },
});
