// ──────────────────────────────────────────────
// DocCraft — TP-01 Template Preview (Royal Quote)
// ──────────────────────────────────────────────
// Full-screen rendered preview of a template using
// the shared block renderer in a WebView (same HTML
// as the PDF export — WYSIWYG). A meta strip shows
// type · pages · last edited, and a sticky bottom
// bar offers [Customise] (secondary) and
// [Use Template] (primary).
// ──────────────────────────────────────────────

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import type { RootStackParamList, Template } from '../../types';
import { renderDocumentHtml, type BusinessInfo } from '../../services/renderer';
import { getTemplate, getTenant } from '../../services/database';
import { relativeTime } from '../../utils/format';
import { buildMockTemplate } from './mockTemplate';

type TemplatePreviewRoute = RouteProp<RootStackParamList, 'TemplatePreview'>;

const DOC_TYPE_LABELS: Record<Template['docType'], string> = {
  quotation: 'Quotation',
  agreement: 'Agreement',
  invoice: 'Invoice',
  receipt: 'Receipt',
  checklist: 'Checklist',
  challan: 'Challan',
  feedback: 'Feedback',
  custom: 'Custom',
};

/** Rough page estimate from the number of visible sections. */
const estimatePages = (template: Template): number =>
  Math.max(1, Math.ceil(template.sections.filter((s) => s.visible).length / 3));

const TemplatePreviewScreen = (): React.JSX.Element => {
  const navigation = useNavigation() as any;
  const route = useRoute<TemplatePreviewRoute>();
  const { templateId } = route.params;

  const [template, setTemplate] = useState<Template | null>(null);
  const [business, setBusiness] = useState<BusinessInfo>({});
  const [loading, setLoading] = useState(true);
  const [webviewKey, setWebviewKey] = useState(0);
  const firstFocus = useRef(true);

  useEffect(() => {
    let cancelled = false;

    const load = async (): Promise<void> => {
      try {
        const [fromDb, tenant] = await Promise.all([
          getTemplate(templateId),
          getTenant(),
        ]);
        if (cancelled) return;
        setTemplate(fromDb ?? buildMockTemplate(templateId));
        if (tenant) {
          setBusiness({
            name: tenant.name,
            ownerName: tenant.ownerName || undefined,
            phone: tenant.phone || undefined,
            email: tenant.email || undefined,
            city: tenant.city || undefined,
            address: tenant.address || undefined,
            gstNo: tenant.gstNo || undefined,
            logoUri: tenant.logoUri || undefined,
          });
        }
      } catch (error) {
        console.error('Failed to load template for preview:', error);
        if (!cancelled) {
          setTemplate(buildMockTemplate(templateId));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [templateId]);

  // When returning from a nested screen Android may have GC'd the WebView.
  // Incrementing the key forces a clean remount without re-fetching data.
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      setWebviewKey((k) => k + 1);
    }, [])
  );

  const html = useMemo(() => {
    if (!template) {
      return '';
    }
    return renderDocumentHtml({
      sections: template.sections,
      theme: template.theme,
      templateName: template.name,
      clientName: null,
    }, business);
  }, [template, business]);

  const metaParts = useMemo(() => {
    if (!template) {
      return [];
    }
    const pages = estimatePages(template);
    return [
      DOC_TYPE_LABELS[template.docType],
      `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      `Edited ${relativeTime(template.updatedAt)}`,
    ];
  }, [template]);

  const handleUseTemplate = useCallback(() => {
    navigation.navigate('DocumentWizard');
  }, [navigation]);

  const handleCustomise = useCallback(() => {
    navigation.navigate('TemplateEditor', { baseTemplateId: templateId });
  }, [navigation, templateId]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Top Bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color={colors.INK} />
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {template?.name ?? 'Template Preview'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.iconButton}
          accessibilityLabel="Share template"
          accessibilityRole="button"
        >
          <Ionicons name="share-outline" size={22} color={colors.INK_2} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          accessibilityLabel="More options"
          accessibilityRole="button"
        >
          <Ionicons name="ellipsis-vertical" size={20} color={colors.INK_2} />
        </TouchableOpacity>
      </View>

      {/* ── Premium badge ── */}
      <View style={styles.badgeRow}>
        <View style={styles.premiumBadge}>
          <Ionicons name="star" size={14} color={'#001355'} />
          <Text style={styles.premiumBadgeText}>PREMIUM LAYOUT</Text>
        </View>
      </View>

      {/* ── Meta strip ── */}
      {metaParts.length > 0 && (
        <View style={styles.metaStrip}>
          {metaParts.map((part, index) => (
            <View key={part} style={styles.metaPartWrap}>
              {index > 0 && <Text style={styles.metaDot}>·</Text>}
              <Text style={styles.metaText}>{part}</Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Rendered preview ── */}
      <View style={styles.canvas}>
        {loading || !template ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.PRIMARY} />
          </View>
        ) : (
          <WebView
            key={webviewKey}
            originWhitelist={['*']}
            source={{ html, baseUrl: 'file:///' }}
            style={styles.webview}
            allowFileAccess
            allowFileAccessFromFileURLs
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="small" color={colors.PRIMARY} />
              </View>
            )}
          />
        )}
      </View>

      {/* ── Sticky bottom bar ── */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleCustomise}
          activeOpacity={0.8}
          accessibilityLabel="Customise template"
          accessibilityRole="button"
        >
          <Ionicons name="options-outline" size={18} color={colors.PRIMARY} />
          <Text style={styles.secondaryLabel}>Customise Template</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleUseTemplate}
          activeOpacity={0.85}
          accessibilityLabel="Use this template"
          accessibilityRole="button"
        >
          <Ionicons name="copy" size={18} color={colors.SURFACE} />
          <Text style={styles.primaryLabel}>Use Template</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default TemplatePreviewScreen;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  topBar: {
    height: sizes.APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.SM,
    backgroundColor: colors.BG,
  },
  iconButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    paddingHorizontal: spacing.XS,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.PRIMARY,
    letterSpacing: -0.3,
  },
  badgeRow: {
    alignItems: 'center',
    paddingBottom: spacing.MD,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.XS + 2,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY_SOFT,
  },
  premiumBadgeText: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: '#001355',
    letterSpacing: 0.8,
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingBottom: spacing.MD,
  },
  metaPartWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaDot: {
    fontSize: 13,
    color: colors.INK_3,
    marginHorizontal: spacing.SM,
  },
  metaText: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    fontWeight: '500',
  },
  canvas: {
    flex: 1,
    paddingBottom: spacing.MD,
  },
  webview: {
    flex: 1,
    backgroundColor: '#E8EAED',
    borderRadius: radii.CARD,
    overflow: 'hidden',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    gap: spacing.MD,
    padding: spacing.BASE,
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    ...shadows.SHEET,
  },
  secondaryButton: {
    flex: 1,
    height: sizes.BUTTON_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    borderRadius: radii.BUTTON,
    borderWidth: 2,
    borderColor: colors.PRIMARY_CONTAINER,
    backgroundColor: colors.SURFACE,
  },
  secondaryLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  primaryButton: {
    flex: 1,
    height: sizes.BUTTON_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    borderRadius: radii.BUTTON,
    backgroundColor: colors.PRIMARY_CONTAINER,
  },
  primaryLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
