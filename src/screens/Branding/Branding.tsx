// ──────────────────────────────────────────────
// Docevo — Branding & Theme Settings Screen
// ──────────────────────────────────────────────
// Logo upload, brand color picker, default theme
// presets, and a live document preview that reacts
// to the selected brand color / theme.
// ──────────────────────────────────────────────

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';
import { LogoSection } from './components/LogoSection';
import { BrandColorPicker } from './components/BrandColorPicker';
import { ThemePresets, type ThemePreset } from './components/ThemePresets';
import { LivePreview } from './components/LivePreview';
import { useTenantContext } from '../../context/TenantContext';
import { ImagePickerSheet } from '../TemplateEditor/components/ImagePickerSheet';
import { saveImageLocally } from '../../services/imageStorage';

// ── Mock Data ─────────────────────────────────

const LOGO_FALLBACK = require('../../../assets/icon.png');

// Theme preset swatch colors are literal brand values taken directly from
// the Stitch HTML — branding screens legitimately need literal hex values.
const THEME_PRESETS: ThemePreset[] = [
  {
    key: 'modern',
    name: 'Modern',
    cardBg: '#FFFFFF',
    lineColor: '#E1E2E4', // surface-container-high
    accent: '#003FD7', // primary
    labelColor: '#191C1E',
  },
  {
    key: 'classic',
    name: 'Classic',
    cardBg: '#1A1C1E',
    lineColor: '#43474E',
    accent: '#D1E1FF',
    labelColor: '#FFFFFF',
  },
  {
    key: 'serene',
    name: 'Serene',
    cardBg: '#FDFCF9',
    lineColor: '#F1EFE7',
    accent: '#6750A4',
    labelColor: '#191C1E',
  },
  {
    key: 'organic',
    name: 'Organic',
    cardBg: '#FFFFFF',
    lineColor: '#E2E8F0',
    accent: '#15803D',
    labelColor: '#191C1E',
  },
];

const DEFAULT_HEX = '003FD7'; // primary, sans leading '#'

// ── Screen ────────────────────────────────────

const Branding = () => {
  const navigation = useNavigation();
  const { tenant, updateTenant } = useTenantContext();

  const tenantBrandHex = (tenant?.brandColor ?? '#003FD7').replace('#', '').toUpperCase();
  const [brandHex, setBrandHex] = useState<string>(tenantBrandHex);
  const [selectedThemeKey, setSelectedThemeKey] = useState<string>(() => {
    try {
      const themeJson = tenant?.defaultThemeJson ? JSON.parse(tenant.defaultThemeJson) : {};
      return typeof themeJson.presetId === 'string' ? themeJson.presetId : 'modern';
    } catch {
      return 'modern';
    }
  });
  const [saving, setSaving] = useState(false);
  const [logoUri, setLogoUri] = useState<string | null>(tenant?.logoUri || null);
  const [imagePickerVisible, setImagePickerVisible] = useState(false);

  useEffect(() => {
    setBrandHex(tenantBrandHex);
  }, [tenantBrandHex]);

  useEffect(() => {
    setLogoUri(tenant?.logoUri || null);
  }, [tenant?.logoUri]);

  const brandColor = useMemo(() => `#${brandHex.padEnd(6, '0')}`, [brandHex]);

  const handleSelectTheme = useCallback((preset: ThemePreset) => {
    setSelectedThemeKey(preset.key);
    setBrandHex(preset.accent.replace('#', '').toUpperCase());
  }, []);

  const handleChangeLogo = useCallback(() => {
    setImagePickerVisible(true);
  }, []);

  const handleLogoSelected = useCallback(async (uri: string) => {
    if (!tenant) return;
    try {
      const stored = await saveImageLocally(uri, tenant.id, 'logo');
      setLogoUri(stored.localUri);
      setImagePickerVisible(false);
    } catch {
      Alert.alert('Error', 'Failed to save logo image.');
    }
  }, [tenant]);

  const handleSave = useCallback(async () => {
    if (!tenant) return;
    setSaving(true);
    try {
      const themeJson = JSON.stringify({ presetId: selectedThemeKey });
      await updateTenant({
        ...tenant,
        brandColor: `#${brandHex}`,
        defaultThemeJson: themeJson,
        logoUri: logoUri ?? '',
        updatedAt: new Date().toISOString(),
      });
      Alert.alert('Saved', 'Branding updated successfully.');
    } catch {
      Alert.alert('Error', 'Failed to save branding.');
    } finally {
      setSaving(false);
    }
  }, [brandHex, logoUri, selectedThemeKey, tenant, updateTenant]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader title="Branding" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LogoSection logoUri={logoUri} fallbackSource={LOGO_FALLBACK} onChangeLogo={handleChangeLogo} />

        <BrandColorPicker hex={brandHex} onChangeHex={setBrandHex} />

        <ThemePresets
          presets={THEME_PRESETS}
          selectedKey={selectedThemeKey}
          onSelect={handleSelectTheme}
        />

        <LivePreview brandColor={brandColor} logoSource={logoUri ? { uri: logoUri } : LOGO_FALLBACK} />

        <TouchableOpacity
          style={[styles.saveButton, saving && { opacity: 0.7 }]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Save branding"
        >
          <Text style={styles.saveButtonText}>{saving ? 'Saving…' : 'Save Branding'}</Text>
        </TouchableOpacity>
      </ScrollView>

      <ImagePickerSheet
        visible={imagePickerVisible}
        onClose={() => setImagePickerVisible(false)}
        onImageSelected={handleLogoSelected}
      />
    </SafeAreaView>
  );
};

export default Branding;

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
    gap: spacing.LG,
  },
  saveButton: {
    height: sizes.BUTTON_HEIGHT,
    backgroundColor: colors.PRIMARY,
    borderRadius: radii.INPUT,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.BASE,
    ...shadows.CARD,
  },
  saveButtonText: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '700',
    color: colors.SURFACE,
  },
});
