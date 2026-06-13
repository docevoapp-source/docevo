// ──────────────────────────────────────────────
// Docevo — D-06 Document Info Screen
// ──────────────────────────────────────────────
// Matches designs/stitch/document-info.html:
// a sticky header bar (back + "Document Info" +
// more), a centred header card (logo tile, title,
// doc number, status pill), a Details card of
// icon/label/value rows, a vertical Timeline, an
// Exports card with a single PDF file + reshare
// button, and a bordered red Delete action with a
// caption beneath.
// ──────────────────────────────────────────────

import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';

import { DocevoLogo } from '../../components/DocevoLogo';
import { colors, typography, spacing, radii, shadows } from '../../theme/tokens';
import type { DocumentStatus, RootStackParamList } from '../../types';
import { useDocument, useDeleteDocument } from '../../hooks/useDocuments';
import { useExportedFiles } from '../../hooks/useExportedFiles';
import { useFolder } from '../../hooks/useFolders';
import { formatDate } from '../../utils/format';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

// ── Status Styling ───────────────────────────
// HTML status pill: bg <status>/15, text <status>.

interface StatusStyle {
  chipBg: string;
  chipText: string;
}

const STATUS_STYLES: Record<DocumentStatus, StatusStyle> = {
  draft: {
    chipBg: colors.STATUS_DRAFT_BG,
    chipText: colors.INK_2,
  },
  final: {
    chipBg: colors.STATUS_FINAL + '26', // /15
    chipText: colors.STATUS_FINAL,
  },
  shared: {
    chipBg: colors.STATUS_SHARED + '26',
    chipText: colors.STATUS_SHARED,
  },
  signed: {
    chipBg: colors.STATUS_SIGNED + '26',
    chipText: colors.STATUS_SIGNED,
  },
};

// ── Sub-types ────────────────────────────────

interface DetailRow {
  icon: IoniconsName;
  label: string;
  value: string;
}

interface TimelineEntry {
  id: string;
  title: string;
  time: string;
  active: boolean;
}

// ── Section Header ───────────────────────────

const SectionTitle = ({ children }: { children: string }) => (
  <Text style={styles.sectionTitle}>{children}</Text>
);

// ── Main Screen ──────────────────────────────

const DocumentInfoScreen = () => {
  const navigation = useNavigation() as any;
  const route = useRoute<RouteProp<RootStackParamList, 'DocumentInfo'>>();
  const { documentId } = route.params;

  const { document: doc, loading } = useDocument(documentId);
  const { exports: exportedFiles } = useExportedFiles(documentId);
  const { folder } = useFolder(doc?.folderId ?? undefined);
  const { deleteDoc } = useDeleteDocument();

  const statusStyle = STATUS_STYLES[doc?.status ?? 'draft'];
  const statusLabel = doc
    ? doc.status.charAt(0).toUpperCase() + doc.status.slice(1)
    : 'Draft';

  const title = doc?.clientName ?? doc?.templateName ?? 'Document';
  const docNumber = doc?.docNumber ?? 'DRAFT';

  const detailRows = useMemo((): DetailRow[] => {
    if (!doc) return [];
    return [
      { icon: 'folder-outline', label: 'Folder', value: folder?.name ?? 'None' },
      { icon: 'pricetags-outline', label: 'Template', value: doc.templateName },
      { icon: 'calendar-outline', label: 'Created', value: formatDate(doc.createdAt) },
    ];
  }, [doc, folder]);

  const timeline = useMemo((): TimelineEntry[] => {
    if (!doc) return [];
    const entries: TimelineEntry[] = [];

    if (exportedFiles.length > 0) {
      entries.push({
        id: 'tl-export',
        title: 'Exported PDF',
        time: formatDate(exportedFiles[0].exportedAt),
        active: true,
      });
    }

    if (doc.updatedAt !== doc.createdAt) {
      entries.push({
        id: 'tl-edit',
        title: 'Edited',
        time: formatDate(doc.updatedAt),
        active: entries.length === 0,
      });
    }

    entries.push({
      id: 'tl-create',
      title: 'Created',
      time: formatDate(doc.createdAt),
      active: entries.length === 0,
    });

    return entries;
  }, [doc, exportedFiles]);

  const latestExport = exportedFiles[0];

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Document',
      'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(documentId);
              navigation.goBack();
            } catch {
              Alert.alert('Error', 'Failed to delete document.');
            }
          },
        },
      ],
    );
  }, [deleteDoc, documentId, navigation]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Sticky header bar */}
      <View style={styles.headerBar}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.headerIconButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={24} color={colors.INK} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Document Info</Text>
        </View>
        <TouchableOpacity
          style={styles.headerIconButton}
          activeOpacity={0.7}
          accessibilityLabel="More options"
          accessibilityRole="button"
          onPress={() => {
            Alert.alert('Document Options', undefined, [
              { text: 'Edit', onPress: () => navigation.navigate('Editor', { documentId }) },
              { text: 'Preview', onPress: () => navigation.navigate('Preview', { documentId }) },
              { text: 'Share PDF', onPress: () => navigation.navigate('ShareSheet', { documentId }) },
              { text: 'Cancel', style: 'cancel' },
            ]);
          }}
        >
          <Ionicons name="ellipsis-vertical" size={24} color={colors.INK} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header card */}
        <View style={styles.headerCard}>
          <View style={styles.logoTile}>
            <DocevoLogo size={28} showWordmark={false} />
          </View>
          <Text style={styles.docTitle}>{title}</Text>
          <Text style={styles.docNumber}>{docNumber}</Text>
          <View style={[styles.statusPill, { backgroundColor: statusStyle.chipBg }]}>
            <Text style={[styles.statusPillText, { color: statusStyle.chipText }]}>
              {statusLabel}
            </Text>
          </View>
        </View>

        {/* Details */}
        <SectionTitle>Details</SectionTitle>
        <View style={styles.card}>
          {detailRows.map((row, index) => (
            <View
              key={row.label}
              style={[
                styles.detailRow,
                index < detailRows.length - 1 && styles.rowDivider,
              ]}
            >
              <View style={styles.detailLeft}>
                <Ionicons name={row.icon} size={22} color={colors.INK_3} />
                <Text style={styles.detailLabel}>{row.label}</Text>
              </View>
              <Text style={styles.detailValue} numberOfLines={1}>
                {row.value}
              </Text>
            </View>
          ))}
        </View>

        {/* Timeline */}
        <SectionTitle>Timeline</SectionTitle>
        <View style={styles.timelineCard}>
          {timeline.map((entry, index) => {
            const isLast = index === timeline.length - 1;
            return (
              <View
                key={entry.id}
                style={[styles.timelineRow, !isLast && styles.timelineRowGap]}
              >
                <View style={styles.timelineGutter}>
                  <View
                    style={[
                      styles.timelineDot,
                      entry.active ? styles.timelineDotActive : styles.timelineDotIdle,
                    ]}
                  />
                  {!isLast && <View style={styles.timelineLine} />}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>{entry.title}</Text>
                  <Text style={styles.timelineTime}>{entry.time}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Exports */}
        <SectionTitle>Exports</SectionTitle>
        {latestExport ? (
          <View style={styles.exportCard}>
            <View style={styles.exportLeft}>
              <View style={styles.exportIcon}>
                <Ionicons name="document" size={24} color={colors.DANGER} />
              </View>
              <View style={styles.exportText}>
                <Text style={styles.exportName} numberOfLines={1}>
                  {latestExport.fileName}
                </Text>
                <Text style={styles.exportMeta}>PDF</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.reshareButton}
              activeOpacity={0.8}
              accessibilityLabel="Reshare PDF"
              accessibilityRole="button"
              onPress={() => navigation.navigate('ShareSheet', { documentId })}
            >
              <Ionicons name="share-outline" size={20} color={colors.INK_2} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.exportCard}>
            <Text style={{ fontSize: 14, color: colors.INK_3 }}>No exports yet</Text>
          </View>
        )}

        {/* Delete action */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.85}
            accessibilityLabel="Delete document"
            accessibilityRole="button"
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={22} color={colors.DANGER} />
            <Text style={styles.deleteText}>Delete Document</Text>
          </TouchableOpacity>
          <Text style={styles.deleteCaption}>
            This action cannot be undone. All data will be permanently removed.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DocumentInfoScreen;

// ── Styles ───────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },

  // Header bar (h-16)
  headerBar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER,
    backgroundColor: colors.BG,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.BASE, // gap-4
  },
  headerIconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.PILL,
  },
  headerTitle: {
    fontSize: 20, // headline-sm
    lineHeight: 28,
    fontWeight: '600',
    color: colors.INK,
  },

  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.BASE, // pt-4
    paddingBottom: spacing.XXL,
  },

  // Header card (rounded-2xl 14, centred)
  headerCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD, // 14
    padding: 20, // card-padding
    alignItems: 'center',
    ...shadows.CARD,
  },
  logoTile: {
    width: 64,
    height: 64,
    borderRadius: radii.INPUT, // rounded-xl 12
    backgroundColor: colors.SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.BASE, // mb-4
    overflow: 'hidden',
  },
  docTitle: {
    fontSize: typography.TITLE, // headline-md 24
    lineHeight: 32,
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: -0.24, // -0.01em
    marginBottom: spacing.XS, // mb-1
    textAlign: 'center',
  },
  docNumber: {
    fontSize: 14, // body-md
    color: colors.INK_3,
    marginBottom: spacing.BASE, // mb-4
  },
  statusPill: {
    paddingHorizontal: spacing.BASE, // px-4
    paddingVertical: 6, // py-1.5
    borderRadius: radii.PILL,
  },
  statusPillText: {
    fontSize: typography.MICRO + 1, // label-md 12
    fontWeight: '600',
    letterSpacing: 0.12,
  },

  // Section title (label-md uppercase, mb-3, px-1)
  sectionTitle: {
    fontSize: typography.MICRO + 1, // 12
    fontWeight: '600',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.6, // tracking-wider
    marginTop: spacing.LG, // section gap (space-y-6)
    marginBottom: spacing.MD, // mb-3
    paddingHorizontal: spacing.XS, // px-1
  },

  // Generic card (rounded-2xl 14)
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    ...shadows.CARD,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
  },

  // Detail rows (p-card-padding 20)
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    gap: spacing.BASE,
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD, // gap-3
  },
  detailLabel: {
    fontSize: 14, // body-md
    color: colors.INK,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.INK,
    flexShrink: 1,
    textAlign: 'right',
  },

  // Timeline (card p-card-padding, space-y-6)
  timelineCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: 20,
    ...shadows.CARD,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: spacing.BASE, // gap-4
  },
  timelineRowGap: {
    marginBottom: spacing.LG, // space-y-6 → 24
  },
  timelineGutter: {
    width: 16,
    alignItems: 'center',
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: radii.PILL,
    marginTop: 4, // mt-1
  },
  timelineDotActive: {
    backgroundColor: colors.PRIMARY,
    // shadow ring rgba(47,90,243,0.1) 4px spread
    borderWidth: 4,
    borderColor: colors.PRIMARY_CONTAINER + '1A',
  },
  timelineDotIdle: {
    backgroundColor: '#C4C5D8', // outline-variant
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.BORDER,
    marginTop: 4,
    marginBottom: -spacing.LG, // bridge into the next row's gap (bottom: -8 in HTML)
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 14, // body-md
    fontWeight: '600',
    color: colors.INK,
  },
  timelineTime: {
    fontSize: typography.MICRO + 1, // label-md 12
    color: colors.INK_3,
    marginTop: 2,
  },

  // Exports (card p-card-padding)
  exportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: 20,
    ...shadows.CARD,
  },
  exportLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.BASE, // gap-4
    flex: 1,
    marginRight: spacing.SM,
  },
  exportIcon: {
    width: 48,
    height: 48,
    borderRadius: radii.INPUT, // rounded-xl 12
    backgroundColor: colors.DANGER + '1A', // error/10
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportText: {
    flex: 1,
  },
  exportName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.INK,
  },
  exportMeta: {
    fontSize: typography.MICRO + 1,
    color: colors.INK_3,
    marginTop: 2,
  },
  reshareButton: {
    width: 40,
    height: 40,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Action section (pt-8 pb-4)
  actionSection: {
    paddingTop: spacing.XL, // pt-8
    paddingBottom: spacing.BASE, // pb-4
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM, // gap-2
    height: 50,
    borderRadius: radii.INPUT, // rounded-xl 12
    borderWidth: 2,
    borderColor: colors.DANGER + '33', // error/20
  },
  deleteText: {
    fontSize: typography.BODY, // ~ default
    fontWeight: '600',
    color: colors.DANGER,
  },
  deleteCaption: {
    fontSize: typography.MICRO, // label-sm 11
    color: colors.INK_3,
    textAlign: 'center',
    marginTop: spacing.BASE, // mt-4
    lineHeight: 16,
  },
});
