import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

import { colors, spacing, radii, typography, shadows, sizes } from '../../../theme/tokens';

interface BrandColorPickerProps {
  /** Brand color hex string without the leading '#', e.g. "003FD7". */
  hex: string;
  onChangeHex: (hex: string) => void;
}

export const BrandColorPicker = ({ hex, onChangeHex }: BrandColorPickerProps) => {
  const handleChange = (text: string) => {
    // Keep only hex chars, uppercase, max 6 (matches HTML maxlength=6).
    const cleaned = text.replace(/[^0-9a-fA-F]/g, '').toUpperCase().slice(0, 6);
    onChangeHex(cleaned);
  };

  // The swatch uses the live brand color literal from the hex input.
  const swatchColor = `#${hex.padEnd(6, '0')}`;

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Brand color</Text>
      <View style={styles.row}>
        <View style={[styles.swatch, { backgroundColor: swatchColor }]} />
        <View style={styles.inputBox}>
          <Text style={styles.hash}>#</Text>
          <TextInput
            style={styles.input}
            value={hex}
            onChangeText={handleChange}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={6}
            placeholder="003FD7"
            placeholderTextColor={colors.INK_3}
            accessibilityLabel="Brand color hex value"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: sizes.CARD_PADDING,
    ...shadows.CARD,
  },
  heading: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.BASE,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: '#C4C5D8',
    marginRight: spacing.BASE,
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#C4C5D8',
  },
  hash: {
    fontSize: typography.BODY,
    color: colors.INK_3,
    marginRight: spacing.SM,
    fontVariant: ['tabular-nums'],
  },
  input: {
    flex: 1,
    fontSize: typography.BODY,
    color: colors.INK,
    padding: 0,
    letterSpacing: 1,
  },
});
