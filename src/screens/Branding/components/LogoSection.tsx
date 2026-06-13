import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  type ImageSourcePropType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, radii, shadows } from '../../../theme/tokens';

interface LogoSectionProps {
  logoUri: string | null;
  fallbackSource: ImageSourcePropType;
  onChangeLogo: () => void;
}

export const LogoSection = ({ logoUri, fallbackSource, onChangeLogo }: LogoSectionProps) => {
  const source = logoUri ? { uri: logoUri } : fallbackSource;

  return (
    <View style={styles.section}>
      <View style={styles.logoWrap}>
        <View style={styles.logoCircle}>
          <Image
            source={source}
            style={styles.logoImage}
            resizeMode="cover"
            accessibilityLabel="Brand logo preview"
          />
        </View>
        <TouchableOpacity
          style={styles.editBadge}
          onPress={onChangeLogo}
          activeOpacity={0.8}
          accessibilityLabel="Edit logo"
          accessibilityRole="button"
        >
          <Ionicons name="pencil" size={16} color={colors.SURFACE} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={onChangeLogo}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Change logo"
      >
        <Text style={styles.changeLabel}>
          {logoUri ? 'CHANGE LOGO' : 'UPLOAD LOGO'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    alignItems: 'center',
    paddingVertical: spacing.LG,
  },
  logoWrap: {
    position: 'relative',
    width: 96,
    height: 96,
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.SURFACE_2,
    borderWidth: 1,
    borderColor: colors.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...shadows.CARD,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.CARD,
  },
  changeLabel: {
    marginTop: spacing.BASE,
    fontSize: 12,
    fontWeight: '600',
    color: colors.PRIMARY,
    letterSpacing: 1,
  },
});
