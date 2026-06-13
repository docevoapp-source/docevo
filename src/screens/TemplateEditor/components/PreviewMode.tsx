import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { colors, typography, spacing, radii, shadows } from '../../../theme/tokens';
import type { Template, TemplateSection, ThemeConfig } from '../../../types';
import { renderDocumentHtml, type BusinessInfo } from '../../../services/renderer';
import { useTenantContext } from '../../../context/TenantContext';

type PreviewDataMode = 'sample' | 'empty';

interface PreviewModeProps {
  template: Template;
  selectedPresetId: string;
  onUpdateTheme?: (theme: ThemeConfig) => void;
}

const emptySections = (sections: TemplateSection[]): TemplateSection[] =>
  sections.map((section) => ({
    ...section,
    fields: section.fields.map((f) =>
      f.label === 'row'
        ? { ...f, value: JSON.stringify({ description: '—', qty: 0, rate: 0 }) }
        : { ...f, value: '' }
    ),
  }));

export const PreviewMode = ({
  template,
  selectedPresetId,
  onUpdateTheme,
}: PreviewModeProps): React.JSX.Element => {
  const { tenant } = useTenantContext();
  const [dataMode, setDataMode] = useState<PreviewDataMode>('sample');

  const biz: BusinessInfo = useMemo(() => {
    if (!tenant) return { name: 'Your Business' };
    return {
      name: tenant.name || 'Your Business',
      ownerName: tenant.ownerName || undefined,
      phone: tenant.phone || undefined,
      email: tenant.email || undefined,
      city: tenant.city || undefined,
      address: tenant.address || undefined,
      gstNo: tenant.gstNo || undefined,
      logoUri: tenant.logoUri || undefined,
    };
  }, [tenant]);

  const repeatHeader = template.theme.repeatHeader === true;
  const repeatFooter = template.theme.repeatFooter === true;

  const toggleRepeatHeader = useCallback(() => {
    onUpdateTheme?.({
      ...template.theme,
      repeatHeader: !repeatHeader,
    });
  }, [template.theme, repeatHeader, onUpdateTheme]);

  const toggleRepeatFooter = useCallback(() => {
    onUpdateTheme?.({
      ...template.theme,
      repeatFooter: !repeatFooter,
    });
  }, [template.theme, repeatFooter, onUpdateTheme]);

  const html = useMemo(() => {
    const sections =
      dataMode === 'sample' ? template.sections : emptySections(template.sections);
    return renderDocumentHtml(
      {
        sections,
        theme: { ...template.theme, presetId: selectedPresetId },
        templateName: template.name,
        clientName: dataMode === 'sample' ? 'Sharma Wedding' : null,
      },
      biz,
    );
  }, [template.sections, template.name, template.theme, selectedPresetId, dataMode, biz]);

  return (
    <View style={styles.container}>
      {/* Sample / Empty toggle */}
      <View style={styles.toggle}>
        <TouchableOpacity
          style={[styles.toggleOption, dataMode === 'sample' && styles.toggleActive]}
          onPress={() => setDataMode('sample')}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityState={{ selected: dataMode === 'sample' }}
        >
          <Text
            style={[
              styles.toggleLabel,
              dataMode === 'sample' && styles.toggleLabelActive,
            ]}
          >
            Sample data
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleOption, dataMode === 'empty' && styles.toggleActive]}
          onPress={() => setDataMode('empty')}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityState={{ selected: dataMode === 'empty' }}
        >
          <Text
            style={[
              styles.toggleLabel,
              dataMode === 'empty' && styles.toggleLabelActive,
            ]}
          >
            Empty
          </Text>
        </TouchableOpacity>
      </View>

      {/* Repeat toggles */}
      {onUpdateTheme && (
        <View style={styles.repeatRow}>
          <View style={styles.repeatItem}>
            <Text style={styles.repeatLabel}>Header every page</Text>
            <Switch
              value={repeatHeader}
              onValueChange={toggleRepeatHeader}
              trackColor={{ false: colors.BORDER, true: `${colors.PRIMARY}80` }}
              thumbColor={repeatHeader ? colors.PRIMARY : colors.SURFACE}
            />
          </View>
          <View style={styles.repeatItem}>
            <Text style={styles.repeatLabel}>Footer every page</Text>
            <Switch
              value={repeatFooter}
              onValueChange={toggleRepeatFooter}
              trackColor={{ false: colors.BORDER, true: `${colors.PRIMARY}80` }}
              thumbColor={repeatFooter ? colors.PRIMARY : colors.SURFACE}
            />
          </View>
        </View>
      )}

      {/* Full render */}
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'file:///' }}
        style={styles.webview}
        allowFileAccess
        allowFileAccessFromFileURLs
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.SM,
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.PILL,
    padding: spacing.XS,
    borderWidth: 1,
    borderColor: colors.BORDER,
    ...shadows.CARD,
  },
  toggleOption: {
    flex: 1,
    height: 38,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: colors.SURFACE_2,
  },
  toggleLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_3,
  },
  toggleLabelActive: {
    color: colors.INK,
  },
  repeatRow: {
    flexDirection: 'row',
    gap: spacing.MD,
  },
  repeatItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.BUTTON,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.SM,
    borderWidth: 1,
    borderColor: colors.BORDER,
  },
  repeatLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_2,
    flexShrink: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: '#E8EAED',
    borderRadius: radii.CARD,
    overflow: 'hidden',
  },
});
