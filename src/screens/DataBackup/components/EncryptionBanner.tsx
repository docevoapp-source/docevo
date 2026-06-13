import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing } from '../../../theme/tokens';

export const EncryptionBanner = () => (
  <View style={styles.banner}>
    <View style={styles.overlay} />
    <View style={styles.content}>
      <Ionicons name="shield-checkmark" size={36} color="#FFFFFF" />
      <Text style={styles.title}>End-to-End Encryption</Text>
      <Text style={styles.subtitle}>
        Your data is encrypted locally before being backed up to the cloud.
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  banner: {
    height: 192,
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.PRIMARY, // gradient from-primary in HTML
    // custom-shadow: 0 4px 20px -2px rgba(47,90,243,0.15)
    shadowColor: colors.PRIMARY_CONTAINER,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.PRIMARY_CONTAINER, // gradient to-primary-container
    opacity: 0.35,
  },
  content: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.XL,
  },
  title: {
    fontSize: typography.TITLE,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: spacing.MD,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.CAPTION,
    color: '#FFFFFF',
    opacity: 0.85,
    marginTop: spacing.XS,
    textAlign: 'center',
    lineHeight: 18,
  },
});
