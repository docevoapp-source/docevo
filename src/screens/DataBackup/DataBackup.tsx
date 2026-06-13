// ──────────────────────────────────────────────
// Docevo — Data & Backup Settings Screen
// ──────────────────────────────────────────────
// Storage status meter, data operation rows
// (export / local backup / restore / usage),
// auto-backup toggle, and an encryption banner.
// ──────────────────────────────────────────────

import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { colors, typography, spacing, radii, shadows } from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';
import { StorageCard } from './components/StorageCard';
import { OperationRow, OperationRowData } from './components/OperationRow';
import { EncryptionBanner } from './components/EncryptionBanner';
import { useSyncContext } from '../../context/SyncContext';

// ── Mock Data ─────────────────────────────────

const MOCK_STORAGE = {
  usedLabel: '12.4',
  unitLabel: 'GB',
  usedDetail: '12.4 GB',
  totalDetail: '15.0 GB',
  percentUsed: 82,
};

const DataBackup = () => {
  const navigation = useNavigation();
  const [autoBackup, setAutoBackup] = useState<boolean>(true);
  const { syncing, lastSyncedAt, syncNow } = useSyncContext();

  const handleOperation = useCallback((operation: string) => {
    // TODO: wire up data operation
    Alert.alert('Data & Backup', operation);
  }, []);

  const operationRows: OperationRowData[] = [
    {
      key: 'export',
      icon: 'archive-outline',
      iconBg: colors.PRIMARY_SOFT, // primary-fixed #DDE1FF
      iconColor: colors.PRIMARY,
      title: 'Export all data (ZIP)',
      subtitle: 'Download your complete library',
      onPress: () => handleOperation('Export all data (ZIP)'),
    },
    {
      key: 'local-backup',
      icon: 'save-outline',
      iconBg: '#E2E2E9', // secondary-fixed
      iconColor: '#5D5E64', // secondary
      title: 'Local backup',
      subtitle: 'Secure copy on this device',
      onPress: () => handleOperation('Local backup'),
    },
    {
      key: 'restore',
      icon: 'refresh-outline',
      iconBg: '#FFDBCE', // tertiary-fixed
      iconColor: '#933100', // tertiary
      title: 'Restore from backup',
      subtitle: 'Import previous configurations',
      onPress: () => handleOperation('Restore from backup'),
    },
    {
      key: 'usage',
      icon: 'server-outline',
      iconBg: '#E7E8EA',
      iconColor: colors.INK_2,
      title: 'Storage used',
      subtitle: 'Detailed breakdown by file type',
      trailingValue: '12.4 GB',
      onPress: () => handleOperation('Storage used'),
    },
    {
      key: 'cloud-sync',
      icon: 'cloud-done-outline',
      iconBg: '#E8EDFE',
      iconColor: colors.PRIMARY,
      title: syncing ? 'Syncing…' : 'Sync to Cloud',
      subtitle: lastSyncedAt
        ? `Last synced: ${new Date(lastSyncedAt).toLocaleString()}`
        : 'Not synced yet',
      onPress: syncNow,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader title="Data & Backup" onBack={navigation.goBack} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <View style={styles.intro}>
          <Text style={styles.introTitle}>Management</Text>
          <Text style={styles.introSubtitle}>
            Control your document ecosystem and ensure your data remains secure
            and portable.
          </Text>
        </View>

        {/* Storage status */}
        <StorageCard
          usedLabel={MOCK_STORAGE.usedLabel}
          unitLabel={MOCK_STORAGE.unitLabel}
          totalLabel={MOCK_STORAGE.totalDetail}
          usedDetail={MOCK_STORAGE.usedDetail}
          totalDetail={MOCK_STORAGE.totalDetail}
          percentUsed={MOCK_STORAGE.percentUsed}
        />

        {/* Data operations */}
        <Text style={styles.sectionLabel}>DATA OPERATIONS</Text>
        <View style={styles.groupCard}>
          {operationRows.map((row, index) => (
            <React.Fragment key={row.key}>
              {index > 0 && <View style={styles.divider} />}
              <OperationRow row={row} />
            </React.Fragment>
          ))}
        </View>

        {/* Security */}
        <Text style={styles.sectionLabel}>SECURITY</Text>
        <View style={styles.toggleCard}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>Auto-Backup</Text>
            <Text style={styles.toggleSubtitle}>Sync every 24 hours</Text>
          </View>
          <Switch
            value={autoBackup}
            onValueChange={setAutoBackup}
            trackColor={{ false: colors.SURFACE_2, true: colors.PRIMARY }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={colors.SURFACE_2}
          />
        </View>

        {/* Encryption banner */}
        <View style={styles.bannerWrap}>
          <EncryptionBanner />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DataBackup;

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

  // ── Intro ───────────────────────────────────
  intro: {
    marginTop: spacing.SM,
    marginBottom: spacing.LG,
  },
  introTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.XS,
  },
  introSubtitle: {
    fontSize: 14,
    color: colors.INK_3,
    lineHeight: 20,
  },

  // ── Section label ───────────────────────────
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 0.5,
    marginTop: spacing.LG,
    marginBottom: spacing.MD,
    marginLeft: spacing.XS,
  },

  // ── Group card ──────────────────────────────
  groupCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    overflow: 'hidden',
    ...shadows.CARD,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.SURFACE_2,
    marginHorizontal: spacing.LG,
  },

  // ── Toggle card ─────────────────────────────
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: spacing.LG,
    ...shadows.CARD,
  },
  toggleText: {
    flex: 1,
    marginRight: spacing.BASE,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK,
  },
  toggleSubtitle: {
    fontSize: 14,
    color: colors.INK_3,
    marginTop: 2,
  },

  // ── Banner ──────────────────────────────────
  bannerWrap: {
    marginTop: spacing.XL,
  },
});
