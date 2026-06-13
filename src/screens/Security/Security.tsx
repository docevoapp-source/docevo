// ──────────────────────────────────────────────
// DocCraft — Security Settings Screen
// ──────────────────────────────────────────────
// Account security hub: status banner, access control
// (password / biometric / 2FA), active sessions, and
// destructive account deactivation.
// ──────────────────────────────────────────────

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { colors, typography, spacing, radii, shadows, sizes } from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface SessionData {
  key: string;
  icon: IoniconsName;
  device: string;
  detail: string;
  isCurrent: boolean;
}

// ── Mock Data ─────────────────────────────────

const MOCK_SECURITY = {
  lastCheck: '2 hours ago',
  passwordUpdated: 'Updated 3 months ago',
  twoFactorStatus: 'Enabled via SMS',
};

const MOCK_SESSIONS: SessionData[] = [
  {
    key: 'iphone',
    icon: 'phone-portrait-outline',
    device: 'iPhone 15 Pro',
    detail: 'San Francisco, USA • Online',
    isCurrent: true,
  },
  {
    key: 'macbook',
    icon: 'laptop-outline',
    device: 'MacBook Pro 16"',
    detail: 'San Francisco, USA • 4 hours ago',
    isCurrent: false,
  },
];

// Status tints from HTML (status-final #22C55E, primary #003FD7) ──
const SUCCESS_TINT = 'rgba(34, 197, 94, 0.10)'; // bg-status-final/10
const PRIMARY_TINT = 'rgba(0, 63, 215, 0.05)'; // bg-primary/5
const PRIMARY_CHIP_TINT = 'rgba(0, 63, 215, 0.10)'; // bg-primary/10
const NEUTRAL_TINT = 'rgba(67, 70, 85, 0.05)'; // bg-on-surface-variant/5

// ── Sub-components ────────────────────────────

interface StatusBannerProps {
  lastCheck: string;
}

const StatusBanner = ({ lastCheck }: StatusBannerProps) => (
  <View style={styles.bannerCard}>
    <View style={styles.bannerIcon}>
      <Ionicons name="shield-checkmark" size={28} color={colors.SUCCESS} />
    </View>
    <View style={styles.bannerText}>
      <Text style={styles.bannerTitle}>Your account is secure</Text>
      <Text style={styles.bannerSubtitle}>Last security check: {lastCheck}</Text>
    </View>
  </View>
);

interface SettingRowProps {
  icon: IoniconsName;
  title: string;
  subtitle: string;
  subtitleColor?: string;
  onPress: () => void;
}

const SettingRow = ({
  icon,
  title,
  subtitle,
  subtitleColor,
  onPress,
}: SettingRowProps) => (
  <TouchableOpacity
    style={styles.row}
    activeOpacity={0.6}
    onPress={onPress}
    accessibilityLabel={title}
    accessibilityRole="button"
  >
    <Ionicons name={icon} size={24} color={colors.INK_2} style={styles.rowIcon} />
    <View style={styles.rowContent}>
      <Text style={styles.rowTitle}>{title}</Text>
      <Text style={[styles.rowSubtitle, subtitleColor != null && { color: subtitleColor }]}>
        {subtitle}
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={colors.BORDER} />
  </TouchableOpacity>
);

interface ToggleRowProps {
  icon: IoniconsName;
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
}

const ToggleRow = ({
  icon,
  title,
  subtitle,
  value,
  onValueChange,
}: ToggleRowProps) => (
  <View style={styles.row}>
    <Ionicons name={icon} size={24} color={colors.INK_2} style={styles.rowIcon} />
    <View style={styles.rowContent}>
      <Text style={styles.rowTitle}>{title}</Text>
      <Text style={styles.rowSubtitle}>{subtitle}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: colors.SURFACE_2, true: colors.PRIMARY_CONTAINER }}
      thumbColor={colors.SURFACE}
      ios_backgroundColor={colors.SURFACE_2}
      accessibilityLabel={title}
    />
  </View>
);

interface SessionRowProps {
  session: SessionData;
  onSignOut: () => void;
}

const SessionRow = ({ session, onSignOut }: SessionRowProps) => (
  <View style={styles.row}>
    <View
      style={[
        styles.sessionIcon,
        { backgroundColor: session.isCurrent ? PRIMARY_TINT : NEUTRAL_TINT },
      ]}
    >
      <Ionicons
        name={session.icon}
        size={20}
        color={session.isCurrent ? colors.PRIMARY : colors.INK_2}
      />
    </View>
    <View style={styles.rowContent}>
      <View style={styles.sessionTitleRow}>
        <Text style={styles.rowTitle}>{session.device}</Text>
        {session.isCurrent && (
          <View style={styles.currentChip}>
            <Text style={styles.currentChipText}>Current</Text>
          </View>
        )}
      </View>
      <Text style={styles.rowSubtitle}>{session.detail}</Text>
    </View>
    {!session.isCurrent && (
      <TouchableOpacity
        style={styles.sessionLogout}
        activeOpacity={0.6}
        onPress={onSignOut}
        accessibilityLabel={`Sign out ${session.device}`}
        accessibilityRole="button"
      >
        <Ionicons name="log-out-outline" size={22} color={colors.DANGER} />
      </TouchableOpacity>
    )}
  </View>
);

interface GroupHeaderProps {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

const GroupHeader = ({ title, actionLabel, onActionPress }: GroupHeaderProps) => (
  <View style={styles.groupHeader}>
    <Text style={styles.groupHeaderLabel}>{title}</Text>
    {actionLabel != null && (
      <TouchableOpacity
        onPress={onActionPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
      >
        <Text style={styles.groupHeaderAction}>{actionLabel}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ── Screen ────────────────────────────────────

const Security = () => {
  const navigation = useNavigation();

  const [faceIdEnabled, setFaceIdEnabled] = useState(true);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleNavigate = useCallback((screen: string) => {
    // TODO: wire up navigation
    Alert.alert('Navigate', `Go to: ${screen}`);
  }, []);

  const handleLogOutAll = useCallback(() => {
    Alert.alert(
      'Log out all',
      'Sign out of all other devices? You will stay signed in on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log out all', style: 'destructive', onPress: () => {} },
      ],
    );
  }, []);

  const handleSessionSignOut = useCallback((device: string) => {
    Alert.alert('Sign out device', `Sign out of ${device}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => {} },
    ]);
  }, []);

  const handleDeactivate = useCallback(() => {
    Alert.alert(
      'Deactivate account',
      'This will permanently delete your account and all data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Deactivate', style: 'destructive', onPress: () => {} },
      ],
    );
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader title="Security" onBack={handleBack} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Security status banner */}
        <StatusBanner lastCheck={MOCK_SECURITY.lastCheck} />

        {/* Access control group */}
        <View style={styles.groupCard}>
          <GroupHeader title="ACCESS CONTROL" />
          <SettingRow
            icon="lock-closed-outline"
            title="Change password"
            subtitle={MOCK_SECURITY.passwordUpdated}
            onPress={() => handleNavigate('ChangePassword')}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="scan-outline"
            title="App lock (Face ID)"
            subtitle="Require biometric to open app"
            value={faceIdEnabled}
            onValueChange={setFaceIdEnabled}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="phone-portrait-outline"
            title="Two-factor authentication"
            subtitle={MOCK_SECURITY.twoFactorStatus}
            subtitleColor={colors.SUCCESS}
            onPress={() => handleNavigate('TwoFactor')}
          />
        </View>

        {/* Active sessions group */}
        <View style={styles.groupCard}>
          <GroupHeader
            title="ACTIVE SESSIONS"
            actionLabel="Log out all"
            onActionPress={handleLogOutAll}
          />
          {MOCK_SESSIONS.map((session, index) => (
            <React.Fragment key={session.key}>
              {index > 0 && <View style={styles.divider} />}
              <SessionRow
                session={session}
                onSignOut={() => handleSessionSignOut(session.device)}
              />
            </React.Fragment>
          ))}
        </View>

        {/* Advanced / destructive group */}
        <View style={styles.groupCard}>
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.6}
            onPress={handleDeactivate}
            accessibilityLabel="Deactivate account"
            accessibilityRole="button"
          >
            <Ionicons
              name="trash-outline"
              size={24}
              color={colors.DANGER}
              style={styles.rowIcon}
            />
            <View style={styles.rowContent}>
              <Text style={[styles.rowTitle, styles.dangerTitle]}>Deactivate account</Text>
              <Text style={styles.rowSubtitle}>
                Permanently delete your account and data
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.BORDER} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Security;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.LG,
    paddingBottom: spacing.XXL,
  },

  // ── Status banner ───────────────────────────
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.LG,
    ...shadows.CARD,
  },
  bannerIcon: {
    width: 48,
    height: 48,
    borderRadius: radii.PILL,
    backgroundColor: SUCCESS_TINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: colors.INK_3,
    marginTop: 2,
  },

  // ── Group card ──────────────────────────────
  groupCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.BORDER,
    overflow: 'hidden',
    marginBottom: spacing.BASE,
    ...shadows.CARD,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: sizes.CARD_PADDING,
    paddingVertical: spacing.BASE,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.BORDER,
  },
  groupHeaderLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 0.5,
  },
  groupHeaderAction: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.BORDER,
    marginHorizontal: sizes.CARD_PADDING,
  },

  // ── Rows ────────────────────────────────────
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: sizes.CARD_PADDING,
    paddingVertical: spacing.BASE + spacing.XS, // py-5 ≈ 20px
    minHeight: sizes.LIST_ROW_MIN,
  },
  rowIcon: {
    marginRight: spacing.BASE,
  },
  rowContent: {
    flex: 1,
    marginRight: spacing.SM,
  },
  rowTitle: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK,
  },
  dangerTitle: {
    color: colors.DANGER,
  },
  rowSubtitle: {
    fontSize: 14,
    color: colors.INK_3,
    marginTop: 2,
  },

  // ── Sessions ────────────────────────────────
  sessionIcon: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  sessionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentChip: {
    backgroundColor: PRIMARY_CHIP_TINT,
    paddingHorizontal: spacing.SM,
    paddingVertical: 2,
    borderRadius: radii.PILL,
    marginLeft: spacing.SM,
  },
  currentChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.PRIMARY,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  sessionLogout: {
    padding: spacing.SM,
  },
});
