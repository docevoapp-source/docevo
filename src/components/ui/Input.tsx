import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardTypeOptions,
} from 'react-native';
import { colors, radii, spacing, typography } from '../../theme/tokens';

interface InputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  required?: boolean;
  keyboardType?: KeyboardTypeOptions;
  error?: string;
  secureTextEntry?: boolean;
}

export const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  required = false,
  keyboardType,
  error,
  secureTextEntry,
}: InputProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.INK_3}
        multiline={multiline}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          multiline && styles.multiline,
          focused && styles.focused,
          error ? styles.error : undefined,
        ]}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.BASE,
  },
  label: {
    fontSize: typography.CAPTION,
    color: colors.INK_2,
    marginBottom: spacing.XS,
    fontWeight: '500',
  },
  required: {
    color: colors.DANGER,
  },
  input: {
    backgroundColor: colors.SURFACE_2,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: radii.INPUT,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.MD,
    fontSize: typography.BODY,
    color: colors.INK,
    height: 48,
  },
  multiline: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: spacing.MD,
  },
  focused: {
    borderColor: colors.PRIMARY,
    borderWidth: 2,
  },
  error: {
    borderColor: colors.DANGER,
  },
  errorText: {
    fontSize: typography.MICRO,
    color: colors.DANGER,
    marginTop: spacing.XS,
  },
});
