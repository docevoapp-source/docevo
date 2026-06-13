// ──────────────────────────────────────────────
// Docevo — Shared Top App Bar
// ──────────────────────────────────────────────
// Matches the Stitch "Final Branding" header:
// 64px bar on BG, Docevo wordmark in primary,
// optional back/menu on the left, bell + badge
// (or a custom element) on the right.
// ──────────────────────────────────────────────

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, sizes, radii } from '../theme/tokens';
import { DocevoLogo } from './DocevoLogo';
import { SyncIndicator } from './SyncIndicator';

interface AppBarProps {
  showBack?: boolean;
  onBack?: () => void;
  badgeCount?: number;
  onNotificationPress?: () => void;
  rightElement?: React.ReactNode;
}

export const AppBar = ({
  showBack = false,
  onBack,
  badgeCount = 0,
  onNotificationPress,
  rightElement,
}: AppBarProps) => (
  <View style={styles.container}>
    <View style={styles.left}>
      {showBack && (
        <TouchableOpacity
          style={styles.iconButton}
          onPress={onBack}
          activeOpacity={0.7}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color={colors.PRIMARY} />
        </TouchableOpacity>
      )}
      <DocevoLogo size={28} />
    </View>

    <View style={styles.rightRow}>
      <SyncIndicator />
      {rightElement ?? (
        <TouchableOpacity
          style={styles.iconButton}
          onPress={onNotificationPress}
          activeOpacity={0.7}
          accessibilityLabel={
            badgeCount > 0
              ? `Notifications, ${badgeCount} unread`
              : 'Notifications'
          }
          accessibilityRole="button"
        >
          <Ionicons name="notifications" size={24} color={colors.PRIMARY} />
          {badgeCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badgeCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      )}
    </View>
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
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
  },
  iconButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: radii.PILL,
    backgroundColor: colors.DANGER,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: colors.BG,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.SURFACE,
  },
});
