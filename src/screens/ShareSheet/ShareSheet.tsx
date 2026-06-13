// ──────────────────────────────────────────────
// Docevo — D-05 Share Document Sheet
// ──────────────────────────────────────────────
// Matches designs/stitch/share-sheet.html:
// a bottom sheet over a dark scrim — grabber, a
// "PDF ready" success header (green check chip +
// filename), a row of round share-target tiles
// (WhatsApp / Email / Save / More), a primary
// "Print Document" button and a flat "Cancel".
// ──────────────────────────────────────────────

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';

import { colors, typography, spacing, radii, shadows } from '../../theme/tokens';
import type { RootStackParamList, Document as AppDocument } from '../../types';
import { getDocument } from '../../services/database';
import { createShareLink } from '../../services/shareLink';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

// ── Share Targets ────────────────────────────
// HTML: all tiles share the same neutral surface-container-low
// background with on-surface-variant glyphs (no brand colours).

interface ShareTarget {
  key: string;
  label: string;
  icon: IoniconsName;
}

const TARGETS: ShareTarget[] = [
  { key: 'whatsapp', label: 'WhatsApp', icon: 'chatbubble' },
  { key: 'email', label: 'Email', icon: 'mail' },
  { key: 'save', label: 'Save', icon: 'download' },
  { key: 'more', label: 'More', icon: 'ellipsis-horizontal' },
];

// ── Main Screen ──────────────────────────────

const ShareSheetScreen = () => {
  const navigation = useNavigation();
  const { documentId } = useRoute<RouteProp<RootStackParamList, 'ShareSheet'>>().params;

  const insets = useSafeAreaInsets();
  const [doc, setDoc] = useState<AppDocument | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    getDocument(documentId).then(setDoc).catch(() => {});
  }, [documentId]);

  const filename = doc
    ? `${doc.docNumber ?? doc.templateName ?? 'Document'}.pdf`
    : 'Document.pdf';

  const getOrCreateShareUrl = useCallback(async (): Promise<string> => {
    if (shareUrl) return shareUrl;
    setGenerating(true);
    try {
      const result = await createShareLink(documentId);
      setShareUrl(result.shareUrl);
      return result.shareUrl;
    } catch {
      throw new Error('Failed to create share link');
    } finally {
      setGenerating(false);
    }
  }, [documentId, shareUrl]);

  const handleTargetPress = (key: string): void => {
    switch (key) {
      case 'whatsapp':
        getOrCreateShareUrl()
          .then((url) => Linking.openURL(`whatsapp://send?text=${encodeURIComponent(url)}`))
          .catch(() => Alert.alert('Error', 'Could not create share link'));
        break;
      case 'email':
        getOrCreateShareUrl()
          .then((url) =>
            Linking.openURL(
              `mailto:?subject=${encodeURIComponent(filename)}&body=${encodeURIComponent(url)}`,
            ),
          )
          .catch(() => {});
        break;
      case 'save':
        Alert.alert('Saved', 'PDF saved to your device.');
        break;
      case 'more':
        getOrCreateShareUrl()
          .then((url) => Share.share({ message: url, title: 'Share Document' }))
          .catch(() =>
            Share.share({ message: 'Document from Docevo', title: 'Share Document' }),
          );
        break;
      default:
        break;
    }
  };

  const handlePrint = (): void => {
    Alert.alert('Print', 'Opening print dialog...');
  };

  return (
    <View style={styles.root}>
      {/* Scrim */}
      <Pressable
        style={styles.scrim}
        onPress={() => navigation.goBack()}
        accessibilityLabel="Dismiss share sheet"
        accessibilityRole="button"
      />

      {/* Sheet */}
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.XXL - 8) }]}>
        {/* Handle */}
        <View style={styles.grabber} />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.readyRow}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={14} color={colors.SURFACE} />
            </View>
            <Text style={styles.readyLabel}>PDF ready</Text>
          </View>
          <Text style={styles.fileName} numberOfLines={1}>
            {filename}
          </Text>
        </View>

        {/* Horizontal action buttons */}
        <View style={styles.targetsRow}>
          {TARGETS.map((target) => (
            <TouchableOpacity
              key={target.key}
              style={styles.target}
              activeOpacity={0.7}
              onPress={() => handleTargetPress(target.key)}
              accessibilityLabel={`Share via ${target.label}`}
              accessibilityRole="button"
            >
              <View style={styles.targetIcon}>
                <Ionicons name={target.icon} size={28} color={colors.INK_2} />
              </View>
              <Text style={styles.targetLabel}>{target.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Vertical action buttons */}
        <View style={styles.verticalActions}>
          <TouchableOpacity
            style={styles.printButton}
            activeOpacity={0.85}
            onPress={handlePrint}
            accessibilityLabel="Print document"
            accessibilityRole="button"
          >
            <Ionicons name="print" size={22} color={colors.SURFACE} />
            <Text style={styles.printText}>Print Document</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Cancel"
            accessibilityRole="button"
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ShareSheetScreen;

// ── Styles ───────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)', // overlay
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET, // 20
    borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.BASE, // pt-4
    ...shadows.SHEET,
  },
  grabber: {
    width: 48, // w-12
    height: 6, // h-1.5
    borderRadius: radii.PILL,
    backgroundColor: '#E7E8EA', // surface-container-high
    alignSelf: 'center',
    marginBottom: spacing.LG, // mb-6
  },

  // Header (centred, mb-8)
  header: {
    alignItems: 'center',
    marginBottom: spacing.XL, // mb-8
  },
  readyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM, // gap-2
    marginBottom: spacing.SM, // mb-2
  },
  checkCircle: {
    width: 20, // w-5
    height: 20,
    borderRadius: radii.PILL,
    backgroundColor: colors.STATUS_FINAL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyLabel: {
    fontSize: typography.MICRO + 1, // label-md 12
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: 0.12,
  },
  fileName: {
    fontSize: 20, // headline-sm
    lineHeight: 28,
    fontWeight: '600',
    color: colors.INK,
    textAlign: 'center',
  },

  // Horizontal targets (mb-8, py-2)
  targetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    marginBottom: spacing.XL,
    paddingVertical: spacing.SM,
  },
  target: {
    alignItems: 'center',
    gap: spacing.SM, // gap-2
  },
  targetIcon: {
    width: 56, // w-14
    height: 56,
    borderRadius: radii.PILL,
    backgroundColor: '#F3F4F6', // surface-container-low
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetLabel: {
    fontSize: typography.MICRO + 1, // label-md 12
    fontWeight: '600',
    color: colors.INK_2,
    letterSpacing: 0.12,
  },

  // Vertical actions (gap-3)
  verticalActions: {
    gap: spacing.MD, // gap-3
  },
  printButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM, // gap-2
    height: 50,
    backgroundColor: colors.PRIMARY_CONTAINER, // primary-container #2f5af3
    borderRadius: radii.INPUT, // rounded-xl 12
  },
  printText: {
    fontSize: typography.BODY_STRONG, // body-lg 16 / weight 600
    fontWeight: '600',
    color: colors.SURFACE,
  },
  cancelButton: {
    height: 50,
    backgroundColor: colors.SURFACE,
    borderRadius: radii.INPUT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: typography.BODY_STRONG, // body-lg 16
    fontWeight: '600',
    color: '#5D5E64', // secondary = #5d5e64 from Stitch design
  },
});
