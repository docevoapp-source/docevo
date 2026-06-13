import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { colors, spacing, typography } from '../theme/tokens';

export const OfflineBanner = () => {
  const { isOnline } = useNetworkStatus();

  if (isOnline) return null;

  return (
    <View style={styles.banner}>
      <Ionicons name="cloud-offline-outline" size={16} color={colors.SURFACE} />
      <Text style={styles.text}>You're offline — changes saved locally</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    paddingVertical: spacing.SM,
    backgroundColor: colors.INK_2,
  },
  text: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
