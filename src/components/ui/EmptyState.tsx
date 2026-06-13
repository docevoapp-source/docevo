import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme/tokens';
import { Button } from './Button';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState = ({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) => {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={96} color={colors.INK_3} />
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {actionLabel && onAction && (
        <View style={styles.action}>
          <Button
            title={actionLabel}
            onPress={onAction}
            fullWidth={false}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.XL,
    paddingVertical: spacing.XXL,
  },
  title: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK,
    marginTop: spacing.BASE,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.BODY,
    color: colors.INK_2,
    marginTop: spacing.SM,
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.LG,
  },
});
