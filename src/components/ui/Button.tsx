import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, sizes, typography } from '../../theme/tokens';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'text';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

const VARIANT_STYLES = {
  primary: {
    bg: colors.PRIMARY,
    text: '#FFFFFF',
    border: colors.PRIMARY,
  },
  secondary: {
    bg: colors.SURFACE,
    text: colors.PRIMARY,
    border: colors.PRIMARY,
  },
  danger: {
    bg: colors.SURFACE,
    text: colors.DANGER,
    border: colors.DANGER,
  },
  text: {
    bg: 'transparent',
    text: colors.PRIMARY,
    border: 'transparent',
  },
} as const;

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = true,
  icon,
  style,
}: ButtonProps) => {
  const v = VARIANT_STYLES[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          borderWidth: variant === 'text' ? 0 : 1,
        },
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={18}
              color={v.text}
              style={styles.icon}
            />
          )}
          <Text style={[styles.label, { color: v.text }]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.BUTTON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: typography.BODY,
    fontWeight: '600',
  },
  icon: {
    marginRight: 8,
  },
});
