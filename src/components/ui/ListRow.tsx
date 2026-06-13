import React, { ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, sizes, radii } from '../../theme/tokens';

interface ListRowProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  title: string;
  subtitle?: string;
  rightElement?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  showChevron?: boolean;
  disabled?: boolean;
}

export const ListRow = ({
  icon,
  iconColor = colors.PRIMARY,
  title,
  subtitle,
  rightElement,
  onPress,
  onLongPress,
  showChevron = true,
  disabled = false,
}: ListRowProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled || !onPress}
      activeOpacity={0.6}
      style={[styles.row, disabled && styles.disabled]}
    >
      {icon && (
        <View style={[styles.iconBox, { backgroundColor: iconColor + '1F' }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
      )}
      <View style={styles.content}>
        <Text style={[styles.title, disabled && styles.disabledText]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightElement}
      {onPress && showChevron && (
        <Ionicons
          name="chevron-forward"
          size={18}
          color={colors.INK_3}
          style={styles.chevron}
        />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.LIST_ROW_MIN,
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.MD,
  },
  disabled: {
    opacity: 0.5,
  },
  iconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.INPUT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.MD,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: typography.BODY,
    color: colors.INK,
    fontWeight: '500',
  },
  disabledText: {
    color: colors.INK_3,
  },
  subtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    marginTop: 2,
  },
  chevron: {
    marginLeft: spacing.SM,
  },
});
