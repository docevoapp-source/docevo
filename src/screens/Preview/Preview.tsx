// ──────────────────────────────────────────────
// DocCraft — D-04 Preview & Export Screen
// ──────────────────────────────────────────────
// Renders the document through the generic block
// renderer in a WebView (same HTML used for the
// PDF export — WYSIWYG guarantee), with bottom
// actions to edit or export/share as PDF.
// ──────────────────────────────────────────────

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { WebView } from 'react-native-webview';

import { Ionicons } from '@expo/vector-icons';
import { File as FSFile } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import type { Document as AppDocument, RootStackParamList, TemplateSection } from '../../types';
import { renderDocumentHtml, type BusinessInfo } from '../../services/renderer';
import {
  generateId,
  getDocument,
  getTenant,
  saveExportedFile,
} from '../../services/database';

// ── PDF helpers ───────────────────────────────

const extToMime = (uri: string): string => {
  const ext = uri.split('.').pop()?.toLowerCase();
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'png') return 'image/png';
  if (ext === 'gif') return 'image/gif';
  if (ext === 'webp') return 'image/webp';
  return 'image/png';
};

const fileUriToDataUri = async (uri: string): Promise<string> => {
  try {
    // SDK 54 uses the File class — readAsStringAsync is deprecated and throws.
    const file = new FSFile(uri);
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    // Convert to base64 in 8 KB chunks to avoid call-stack overflow on large images.
    const CHUNK = 8192;
    let binary = '';
    for (let i = 0; i < bytes.length; i += CHUNK) {
      binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
    }
    return `data:${extToMime(uri)};base64,${btoa(binary)}`;
  } catch {
    return uri;
  }
};

// Convert any file:// image URIs to base64 data URIs so expo-print can embed them.
const toBase64Business = async (biz: BusinessInfo): Promise<BusinessInfo> => {
  if (!biz.logoUri?.startsWith('file://')) return biz;
  return { ...biz, logoUri: await fileUriToDataUri(biz.logoUri) };
};

const toBase64Sections = async (sections: TemplateSection[]): Promise<TemplateSection[]> =>
  Promise.all(
    sections.map(async (s) => {
      if (s.type !== 'image-block') return s;
      const fields = await Promise.all(
        s.fields.map(async (f) => {
          if (f.value?.startsWith('file://')) {
            return { ...f, value: await fileUriToDataUri(f.value) };
          }
          return f;
        }),
      );
      return { ...s, fields };
    }),
  );

// ── Screen ────────────────────────────────────

// Mock fallback removed — Preview requires a real document from SQLite.

const DEFAULT_BUSINESS: BusinessInfo = {
  name: 'Sharma Studios',
  phone: '+91 98200 11223',
  email: 'hello@sharmastudios.in',
  city: 'Mumbai',
};

// A4 in PDF points (72dpi): 595 × 842
const A4_WIDTH_PT = 595;
const A4_HEIGHT_PT = 842;

// ── Screen ────────────────────────────────────

type PreviewRoute = RouteProp<RootStackParamList, 'Preview'>;

const PreviewScreen = (): React.JSX.Element => {
  const navigation = useNavigation() as any;
  const route = useRoute<PreviewRoute>();
  const { documentId } = route.params;

  const [document, setDocument] = useState<AppDocument | null>(null);
  const [business, setBusiness] = useState<BusinessInfo>(DEFAULT_BUSINESS);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  useEffect(() => {
    let cancelled = false;

    const load = async (): Promise<void> => {
      try {
        const [doc, tenant] = await Promise.all([
          getDocument(documentId),
          getTenant(),
        ]);
        if (cancelled) return;
        if (doc) {
          setDocument(doc);
        }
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
        console.error('Failed to load document for preview:', error);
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
  }, [documentId]);

  const docPayload = useMemo(() => {
    if (!document) return null;
    return {
      sections: document.sections,
      theme: document.theme,
      templateName: document.templateName,
      docNumber: document.docNumber,
      clientName: document.clientName,
    };
  }, [document]);

  const html = useMemo(() => {
    if (!docPayload) return '';
    return renderDocumentHtml(docPayload, business);
  }, [docPayload, business]);

  const metaLine = useMemo(() => {
    if (!document) {
      return '';
    }
    const parts = [document.clientName, document.templateName].filter(
      (p): p is string => !!p
    );
    return parts.join(' · ');
  }, [document]);

  const handleEdit = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleExportPdf = useCallback(async () => {
    if (!document || !docPayload || exporting) {
      return;
    }
    setExporting(true);
    try {
      // expo-print cannot load file:// URIs — convert all local images to base64 first.
      const [printBiz, printSections] = await Promise.all([
        toBase64Business(business),
        toBase64Sections(document.sections),
      ]);
      const pdfHtml = renderDocumentHtml(
        { ...docPayload, sections: printSections },
        printBiz,
        { forPrint: true },
      );
      const { uri } = await Print.printToFileAsync({
        html: pdfHtml,
        width: A4_WIDTH_PT,
        height: A4_HEIGHT_PT,
      });

      try {
        await saveExportedFile({
          id: generateId(),
          tenantId: document.tenantId,
          documentId: document.id,
          fileName: `${document.docNumber ?? document.templateName}.pdf`,
          filePath: uri,
          exportedAt: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Failed to record exported file:', error);
      }

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
      } else {
        Alert.alert('Exported', `PDF saved to:\n${uri}`);
      }
    } catch (error) {
      console.error('PDF export failed:', error);
      Alert.alert('Export failed', 'Could not generate the PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  }, [document, docPayload, business, exporting]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Top Bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleEdit}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={colors.INK} />
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>Preview</Text>
          {metaLine !== '' && (
            <Text style={styles.metaLine} numberOfLines={1}>
              {metaLine}
            </Text>
          )}
        </View>
      </View>

      {/* ── Document Canvas ── */}
      <View style={styles.canvas}>
        {loading || !document ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.PRIMARY} />
          </View>
        ) : (
          <WebView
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

      {/* ── Bottom Action Bar ── */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={handleEdit}
          disabled={exporting}
        >
          <Ionicons name="create-outline" size={20} color={colors.INK} />
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => document && (navigation as any).navigate('ShareSheet', { documentId: document.id })}
          disabled={!document}
        >
          <Ionicons name="share-outline" size={20} color={colors.INK} />
          <Text style={styles.editButtonText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.exportButton, exporting && styles.exportButtonDisabled]}
          onPress={handleExportPdf}
          disabled={exporting || loading}
        >
          {exporting ? (
            <ActivityIndicator size="small" color={colors.SURFACE} />
          ) : (
            <Ionicons name="download-outline" size={20} color={colors.SURFACE} />
          )}
          <Text style={styles.exportButtonText}>
            {exporting ? 'Exporting…' : 'Export PDF'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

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
    paddingHorizontal: spacing.SCREEN_GUTTER,
    backgroundColor: colors.BG,
  },
  backButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.SM,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: typography.TITLE,
    fontWeight: '600',
    color: colors.INK,
  },
  metaLine: {
    fontSize: 12,
    color: colors.INK_3,
    marginTop: 2,
  },
  canvas: {
    flex: 1,
    paddingTop: spacing.XS,
    paddingBottom: spacing.MD,
  },
  webview: {
    flex: 1,
    backgroundColor: '#E8EAED',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBar: {
    flexDirection: 'row',
    gap: spacing.MD,
    padding: spacing.BASE,
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
  },
  editButton: {
    flex: 1,
    height: sizes.BUTTON_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    borderRadius: radii.BUTTON,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  editButtonText: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },
  exportButton: {
    flex: 2,
    height: sizes.BUTTON_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    borderRadius: radii.BUTTON,
    backgroundColor: colors.PRIMARY_CONTAINER,
  },
  exportButtonDisabled: {
    opacity: 0.7,
  },
  exportButtonText: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});

export default PreviewScreen;
