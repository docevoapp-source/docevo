// ──────────────────────────────────────────────
// Docevo — T-01 Home / Dashboard Screen
// ──────────────────────────────────────────────
// Matches designs/stitch/dashboard-final.html:
// app bar, greeting, quick action pills, setup
// checklist card with progress ring, KPI grid
// and recent documents card.
// ──────────────────────────────────────────────

import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';
import { AppBar } from '../../components/AppBar';
import { colors, typography, spacing, radii, shadows, sizes } from '../../theme/tokens';
import { useTenantContext } from '../../context/TenantContext';
import { useDocumentStats, useRecentDocuments } from '../../hooks/useDocuments';
import { useNotifications } from '../../hooks/useNotifications';
import { formatINR } from '../../utils/format';
import type { DocType, DocumentStatus, Document as AppDocument } from '../../types';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface KpiItem {
  label: string;
  value: string;
  icon: IoniconsName;
  iconColor: string;
}

interface RecentDoc {
  id: string;
  title: string;
  date: string;
  docType: DocType;
  status: DocumentStatus;
}

interface QuickCreateItem {
  label: string;
  docType: DocType;
  icon: IoniconsName;
}

// ── Constants ─────────────────────────────────

const STATUS_CHIP_STYLES: Record<DocumentStatus, { bg: string; text: string }> = {
  draft: { bg: colors.STATUS_DRAFT_BG, text: colors.INK },
  final: { bg: colors.STATUS_FINAL + '26', text: colors.STATUS_FINAL },
  shared: { bg: colors.STATUS_SHARED + '26', text: colors.STATUS_SHARED },
  signed: { bg: colors.STATUS_SIGNED + '26', text: colors.STATUS_SIGNED },
};

const DOC_TYPE_ICONS: Record<string, IoniconsName> = {
  quotation: 'document-text',
  invoice: 'receipt',
  receipt: 'card',
  agreement: 'newspaper',
  checklist: 'checkbox',
  challan: 'cube',
  feedback: 'chatbox-ellipses',
  custom: 'document',
};

// ── Helpers ──────────────────────────────────

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const shortDate = (iso: string): string => {
  const d = new Date(iso);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

const docToRecentDoc = (doc: AppDocument): RecentDoc => ({
  id: doc.id,
  title: doc.clientName
    ? `${doc.templateName} — ${doc.clientName}`
    : doc.templateName,
  date: shortDate(doc.updatedAt),
  docType: doc.docType,
  status: doc.status,
});

const QUICK_CREATE_ITEMS: QuickCreateItem[] = [
  { label: 'Quotation', docType: 'quotation', icon: 'document-text-outline' },
  { label: 'Invoice', docType: 'invoice', icon: 'receipt-outline' },
  { label: 'Receipt', docType: 'receipt', icon: 'card-outline' },
];

// ── Helpers ───────────────────────────────────

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const capitalizeStatus = (status: DocumentStatus): string =>
  status.charAt(0).toUpperCase() + status.slice(1);

// ── Progress Ring ─────────────────────────────

interface ProgressRingProps {
  completed: number;
  total: number;
}

const ProgressRing = ({ completed, total }: ProgressRingProps) => (
  <View style={styles.ringOuter}>
    <View style={styles.ringArc} />
    <Text style={styles.ringText}>
      {completed}/{total}
    </Text>
  </View>
);

// ── DocumentRow Component ─────────────────────

interface DocumentRowProps {
  doc: RecentDoc;
  isLast: boolean;
  onPress: (id: string) => void;
}

const DocumentRow = ({ doc, isLast, onPress }: DocumentRowProps) => {
  const iconName = DOC_TYPE_ICONS[doc.docType] ?? 'document';
  const chip = STATUS_CHIP_STYLES[doc.status];

  return (
    <TouchableOpacity
      style={[styles.docRow, !isLast && styles.docRowBorder]}
      activeOpacity={0.7}
      onPress={() => onPress(doc.id)}
      accessibilityRole="button"
      accessibilityLabel={`${doc.title}, ${doc.status}`}
    >
      <View style={styles.docIconBox}>
        <Ionicons name={iconName} size={20} color={colors.PRIMARY} />
      </View>
      <View style={styles.docTextContainer}>
        <Text style={styles.docTitle} numberOfLines={1}>
          {doc.title}
        </Text>
        <Text style={styles.docDate} numberOfLines={1}>
          {doc.date}
        </Text>
      </View>
      <View style={[styles.statusChip, { backgroundColor: chip.bg }]}>
        <Text style={[styles.statusChipText, { color: chip.text }]}>
          {capitalizeStatus(doc.status)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// ── HomeScreen Component ──────────────────────

const HomeScreen = () => {
  const navigation = useNavigation() as any;
  const { tenant } = useTenantContext();
  const { stats } = useDocumentStats();
  const { documents: recentDocs } = useRecentDocuments(3);
  const { unreadCount } = useNotifications();
  const greeting = useMemo(() => getGreeting(), []);

  const firstName = tenant?.ownerName?.split(' ')[0] ?? 'there';
  const businessName = tenant?.name ?? 'Your Business';
  const plan = tenant?.plan ?? 'trial';
  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);

  const kpis: KpiItem[] = useMemo(() => [
    { label: 'Documents', value: String(stats.total), icon: 'document-text', iconColor: colors.PRIMARY },
    { label: 'Invoiced', value: formatINR(stats.invoicedAmount), icon: 'wallet', iconColor: colors.SUCCESS },
    { label: 'Drafts', value: String(stats.drafts), icon: 'create', iconColor: colors.INK_2 },
    { label: 'Shared', value: String(stats.shared), icon: 'share-outline', iconColor: colors.STATUS_SHARED },
  ], [stats]);

  const recentDocItems = useMemo(() => recentDocs.map(docToRecentDoc), [recentDocs]);

  const setupChecklist = useMemo(() => {
    let completed = 0;
    const total = 4;
    if (tenant?.name) completed++;
    if (tenant?.logoUri) completed++;
    if (tenant?.phone) completed++;
    if (stats.total > 0) completed++;
    return { completed, total };
  }, [tenant, stats.total]);

  const showChecklist = setupChecklist.completed < setupChecklist.total;

  const handleNotificationPress = () => navigation.navigate('Notifications');
  const handleDocPress = (id: string) => navigation.navigate('DocumentInfo', { documentId: id });
  const handleViewAllPress = () => navigation.navigate('Documents');
  const handleQuickCreate = (_docType: DocType) => navigation.navigate('DocumentWizard');
  const handleChecklistPress = () => navigation.navigate('Settings');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppBar
        badgeCount={unreadCount}
        onNotificationPress={handleNotificationPress}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Greeting ───────────────────────── */}
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>
            {greeting}, {firstName}
          </Text>
          <Text style={styles.businessLine}>
            {businessName} · {planLabel}
          </Text>
        </View>

        {/* ── Quick Action Pills ─────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.pillsScroll}
          contentContainerStyle={styles.pillsContent}
        >
          {QUICK_CREATE_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.docType}
              style={styles.pill}
              activeOpacity={0.7}
              onPress={() => handleQuickCreate(item.docType)}
              accessibilityLabel={`Create ${item.label}`}
              accessibilityRole="button"
            >
              <Ionicons name={item.icon} size={18} color={colors.INK_2} />
              <Text style={styles.pillText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Setup Checklist Card ───────────── */}
        {showChecklist && (
          <TouchableOpacity
            style={styles.checklistCard}
            activeOpacity={0.7}
            onPress={handleChecklistPress}
            accessibilityLabel={`Finish account setup, ${setupChecklist.completed} of ${setupChecklist.total} steps complete`}
            accessibilityRole="button"
          >
            <View style={styles.checklistText}>
              <Text style={styles.checklistTitle}>Finish account setup</Text>
              <Text style={styles.checklistSubtitle}>
                Complete {setupChecklist.total - setupChecklist.completed} more steps to go live
              </Text>
            </View>
            <ProgressRing completed={setupChecklist.completed} total={setupChecklist.total} />
          </TouchableOpacity>
        )}

        {/* ── KPI Grid ───────────────────────── */}
        <View style={styles.kpiGrid}>
          {kpis.map((kpi) => (
            <TouchableOpacity
              key={kpi.label}
              style={styles.kpiCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('Documents')}
              accessibilityLabel={`${kpi.label}: ${kpi.value}. Tap to view documents.`}
              accessibilityRole="button"
            >
              <Ionicons
                name={kpi.icon}
                size={22}
                color={kpi.iconColor}
                style={styles.kpiIcon}
              />
              <Text style={styles.kpiValue}>{kpi.value}</Text>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Recent Documents ───────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent documents</Text>
          <TouchableOpacity
            onPress={handleViewAllPress}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="View all documents"
            accessibilityRole="button"
          >
            <Text style={styles.viewAllLink}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.recentDocsCard}>
          {recentDocItems.length > 0 ? (
            recentDocItems.map((doc, index) => (
              <DocumentRow
                key={doc.id}
                doc={doc}
                isLast={index === recentDocItems.length - 1}
                onPress={handleDocPress}
              />
            ))
          ) : (
            <View style={styles.docRow}>
              <Text style={styles.docDate}>No documents yet</Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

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
    paddingTop: spacing.BASE,
  },

  // Greeting
  greetingSection: {
    marginBottom: spacing.LG,
  },
  greeting: {
    fontSize: typography.TITLE,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.XS,
  },
  businessLine: {
    fontSize: 14,
    color: colors.INK_3,
  },

  // Quick action pills
  pillsScroll: {
    marginHorizontal: -spacing.SCREEN_GUTTER,
    marginBottom: spacing.LG,
  },
  pillsContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    gap: spacing.SM,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    height: 40,
    paddingHorizontal: spacing.BASE,
    backgroundColor: colors.SURFACE,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: radii.PILL,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_2,
  },

  // Setup checklist card
  checklistCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.LG,
    ...shadows.CARD,
  },
  checklistText: {
    flex: 1,
    marginRight: spacing.BASE,
  },
  checklistTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.XS,
  },
  checklistSubtitle: {
    fontSize: 14,
    color: colors.INK_3,
  },

  // Progress ring
  ringOuter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    borderColor: colors.PRIMARY + '33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringArc: {
    position: 'absolute',
    top: -4,
    left: -4,
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    borderTopColor: colors.PRIMARY,
    borderRightColor: colors.PRIMARY,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  ringText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.PRIMARY,
  },

  // KPI grid
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.SM,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.BASE,
    ...shadows.CARD,
  },
  kpiIcon: {
    marginBottom: spacing.SM,
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.INK,
    marginBottom: 2,
  },
  kpiLabel: {
    fontSize: 12,
    color: colors.INK_3,
  },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.BASE,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
  },
  viewAllLink: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.PRIMARY,
  },

  // Recent documents card
  recentDocsCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    overflow: 'hidden',
    marginBottom: spacing.LG,
    ...shadows.CARD,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.BASE,
  },
  docRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
  },
  docIconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: 8,
    backgroundColor: colors.PRIMARY_CONTAINER + '1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  docTextContainer: {
    flex: 1,
    marginRight: spacing.SM,
  },
  docTitle: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: 2,
  },
  docDate: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
  },
  statusChip: {
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS,
    borderRadius: radii.PILL,
  },
  statusChipText: {
    fontSize: typography.MICRO,
    fontWeight: '500',
  },

  // Bottom spacer
  bottomSpacer: {
    height: spacing.XL,
  },
});
