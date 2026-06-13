// ──────────────────────────────────────────────
// DocCraft — T-04 Settings Hub Screen
// ──────────────────────────────────────────────
// Central settings hub with profile header, grouped
// settings sections, and sign-out action.
// ──────────────────────────────────────────────

import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../context/AuthContext';
import { useTenantContext } from '../../context/TenantContext';
import { colors, typography, spacing, radii, shadows, sizes } from '../../theme/tokens';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface SettingsRowData {
  key: string;
  icon: IoniconsName;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  disabled?: boolean;
  disabledLabel?: string;
  danger?: boolean;
  showChevron?: boolean;
  onPress?: () => void;
}

// ── Sub-components ────────────────────────────

interface ProfileHeaderProps {
  businessName: string;
  email: string;
  initials: string;
  onPress: () => void;
}

const ProfileHeader = ({
  businessName,
  email,
  initials,
  onPress,
}: ProfileHeaderProps) => (
  <TouchableOpacity
    style={styles.profileCard}
    activeOpacity={0.7}
    onPress={onPress}
    accessibilityLabel="Business profile"
    accessibilityRole="button"
  >
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{initials}</Text>
    </View>
    <View style={styles.profileInfo}>
      <Text style={styles.profileName} numberOfLines={1}>
        {businessName}
      </Text>
      <Text style={styles.profileEmail} numberOfLines={1}>
        {email}
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={colors.INK_3} />
  </TouchableOpacity>
);

interface SettingsRowProps {
  row: SettingsRowData;
}

const SettingsRow = ({ row }: SettingsRowProps) => {
  const handlePress = useCallback(() => {
    if (row.disabled) return;
    if (row.onPress) {
      row.onPress();
    }
  }, [row]);

  return (
    <TouchableOpacity
      style={[styles.row, row.disabled && styles.rowDisabled]}
      activeOpacity={row.disabled ? 1 : 0.6}
      onPress={handlePress}
      accessibilityLabel={row.title}
      accessibilityRole="button"
      accessibilityState={{ disabled: row.disabled }}
    >
      <View
        style={[
          styles.iconBox,
          { backgroundColor: row.disabled ? colors.SURFACE_2 : row.iconBg },
        ]}
      >
        <Ionicons
          name={row.icon}
          size={20}
          color={row.disabled ? colors.INK_3 : row.iconColor}
        />
      </View>

      <View style={styles.rowContent}>
        <Text
          style={[
            styles.rowTitle,
            row.disabled && styles.rowTitleDisabled,
            row.danger && styles.rowTitleDanger,
          ]}
          numberOfLines={1}
        >
          {row.title}
        </Text>
        {row.subtitle != null && (
          <Text
            style={[styles.rowSubtitle, row.disabled && styles.rowSubtitleDisabled]}
            numberOfLines={1}
          >
            {row.subtitle}
          </Text>
        )}
      </View>

      {row.disabledLabel != null && (
        <View style={styles.soonChip}>
          <Text style={styles.soonChipText}>{row.disabledLabel}</Text>
        </View>
      )}

      {(row.showChevron ?? true) && !row.danger && (
        <Ionicons
          name="chevron-forward"
          size={18}
          color={row.disabled ? colors.BORDER : colors.INK_3}
        />
      )}
    </TouchableOpacity>
  );
};

interface SettingsGroupProps {
  rows: SettingsRowData[];
}

const SettingsGroup = ({ rows }: SettingsGroupProps) => (
  <View style={styles.groupCard}>
    {rows.map((row, index) => (
      <React.Fragment key={row.key}>
        {index > 0 && <View style={styles.divider} />}
        <SettingsRow row={row} />
      </React.Fragment>
    ))}
  </View>
);

interface SectionLabelProps {
  title: string;
}

const SectionLabel = ({ title }: SectionLabelProps) => (
  <Text style={styles.sectionLabel}>{title}</Text>
);

// ── Screen ────────────────────────────────────

const SettingsScreen = () => {
  const navigation = useNavigation();
  const { signOut } = useAuth();
  const { tenant } = useTenantContext();

  const businessName = tenant?.name ?? 'Your Business';
  const email = tenant?.email ?? '';
  const initials = businessName
    .split(' ')
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
  const planLabel = (tenant?.plan ?? 'trial').charAt(0).toUpperCase() + (tenant?.plan ?? 'trial').slice(1);
  const trialDaysLeft = tenant?.trialEndsAt
    ? Math.max(0, Math.ceil((new Date(tenant.trialEndsAt).getTime() - Date.now()) / 86400000))
    : 0;

  const handleNavigation = useCallback((screen: string) => {
    (navigation as any).navigate(screen);
  }, [navigation]);

  const handleSignOut = useCallback(() => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  }, [signOut]);

  const accountRows: SettingsRowData[] = [
    {
      key: 'business-profile',
      icon: 'person',
      iconBg: '#E8EDFE',
      iconColor: colors.PRIMARY,
      title: 'Business Profile',
      onPress: () => handleNavigation('BusinessProfile'),
    },
    {
      key: 'branding',
      icon: 'color-palette',
      iconBg: '#FCE8F3',
      iconColor: '#D63384',
      title: 'Branding & Theme',
      onPress: () => handleNavigation('Branding'),
    },
    {
      key: 'doc-defaults',
      icon: 'document-text',
      iconBg: '#E0F5EA',
      iconColor: colors.SUCCESS,
      title: 'Document Defaults',
      onPress: () => handleNavigation('DocumentDefaults'),
    },
    {
      key: 'team',
      icon: 'people',
      iconBg: colors.SURFACE_2,
      iconColor: colors.INK_3,
      title: 'Team Members',
      disabled: true,
      disabledLabel: 'soon',
      onPress: () => handleNavigation('TeamMembers'),
    },
  ];

  const subscriptionRows: SettingsRowData[] = [
    {
      key: 'plan-billing',
      icon: 'card',
      iconBg: '#FFF3E0',
      iconColor: colors.WARNING,
      title: 'Plan & Billing',
      subtitle: `${planLabel} · ${trialDaysLeft}d left`,
      onPress: () => handleNavigation('PlanBilling'),
    },
  ];

  const dataRows: SettingsRowData[] = [
    {
      key: 'data-backup',
      icon: 'server',
      iconBg: '#E8EDFE',
      iconColor: colors.PRIMARY,
      title: 'Data & Backup',
      onPress: () => handleNavigation('DataBackup'),
    },
    {
      key: 'security',
      icon: 'lock-closed',
      iconBg: '#E0F5EA',
      iconColor: colors.SUCCESS,
      title: 'Security',
      onPress: () => handleNavigation('Security'),
    },
  ];

  const bottomRows: SettingsRowData[] = [
    {
      key: 'help-about',
      icon: 'help-circle',
      iconBg: colors.SURFACE_2,
      iconColor: colors.INK_2,
      title: 'Help & About',
      onPress: () => handleNavigation('HelpAbout'),
    },
    {
      key: 'sign-out',
      icon: 'log-out',
      iconBg: '#FDECEC',
      iconColor: colors.DANGER,
      title: 'Sign Out',
      danger: true,
      showChevron: false,
      onPress: handleSignOut,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Text style={styles.largeTitle}>Settings</Text>

        {/* Profile Header */}
        <ProfileHeader
          businessName={businessName}
          email={email}
          initials={initials}
          onPress={() => handleNavigation('BusinessProfile')}
        />

        {/* Account Section */}
        <SectionLabel title="ACCOUNT" />
        <SettingsGroup rows={accountRows} />

        {/* Subscription Section */}
        <SectionLabel title="SUBSCRIPTION" />
        <SettingsGroup rows={subscriptionRows} />

        {/* Data Section */}
        <SectionLabel title="DATA" />
        <SettingsGroup rows={dataRows} />

        {/* Bottom Section (no label) */}
        <View style={styles.bottomSpacer} />
        <SettingsGroup rows={bottomRows} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;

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
    paddingBottom: spacing.XXL,
  },

  // ── Title ───────────────────────────────────
  largeTitle: {
    fontSize: typography.LARGE_TITLE,
    fontWeight: '700',
    color: colors.INK,
    marginTop: spacing.LG,
    marginBottom: spacing.BASE,
  },

  // ── Profile Card ────────────────────────────
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: spacing.BASE,
    marginBottom: spacing.LG,
    ...shadows.CARD,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.MD,
  },
  avatarText: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '700',
    color: colors.SURFACE,
  },
  profileInfo: {
    flex: 1,
    marginRight: spacing.SM,
  },
  profileName: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: typography.CAPTION,
    color: colors.INK_2,
  },

  // ── Section Label ───────────────────────────
  sectionLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '700',
    color: colors.INK_2,
    letterSpacing: 0.5,
    marginBottom: spacing.SM,
    marginTop: spacing.SM,
    marginLeft: spacing.XS,
  },

  // ── Group Card ──────────────────────────────
  groupCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    overflow: 'hidden',
    marginBottom: spacing.BASE,
    ...shadows.CARD,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.BORDER,
    marginLeft: sizes.ICON_BOX + spacing.BASE + spacing.MD,
  },

  // ── Row ─────────────────────────────────────
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.MD,
    minHeight: sizes.LIST_ROW_MIN,
  },
  rowDisabled: {
    opacity: 0.7,
  },
  iconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.INPUT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.MD,
  },
  rowContent: {
    flex: 1,
    marginRight: spacing.SM,
  },
  rowTitle: {
    fontSize: typography.BODY,
    fontWeight: '500',
    color: colors.INK,
  },
  rowTitleDisabled: {
    color: colors.INK_3,
  },
  rowTitleDanger: {
    color: colors.DANGER,
    fontWeight: '600',
  },
  rowSubtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_2,
    marginTop: 2,
  },
  rowSubtitleDisabled: {
    color: colors.INK_3,
  },

  // ── Chips ───────────────────────────────────
  soonChip: {
    backgroundColor: colors.SURFACE_2,
    paddingHorizontal: spacing.SM,
    paddingVertical: 2,
    borderRadius: radii.PILL,
    marginRight: spacing.SM,
  },
  soonChipText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_3,
  },

  // ── Misc ────────────────────────────────────
  bottomSpacer: {
    height: spacing.SM,
  },
});
