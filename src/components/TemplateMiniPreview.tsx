import React, { useEffect, useMemo, useState } from 'react';
import { InteractionManager, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { renderDocumentHtml, type BusinessInfo } from '../services/renderer';
import { useTenantContext } from '../context/TenantContext';
import type { Template } from '../types';

interface Props {
  template: Template;
  businessInfo?: BusinessInfo;
}

// Injected after page load — forces scroll to top so the document header
// is always visible in the thumbnail card, regardless of content height.
const SCROLL_RESET_JS = `
  (function(){
    window.scrollTo(0,0);
    document.documentElement.scrollTop=0;
    document.body.scrollTop=0;
  })();
  true;
`;

export const TemplateMiniPreview = ({ template, businessInfo }: Props): React.JSX.Element => {
  const { tenant } = useTenantContext();

  // Defer WebView mount until after the current interaction/animation completes.
  // Multiple simultaneous WebViews on Android exhaust the hardware layer budget
  // and render as blank grey. Staggering via InteractionManager fixes this.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => setReady(true));
    return () => task.cancel();
  }, []);

  const biz: BusinessInfo = useMemo(() => {
    if (businessInfo) return businessInfo;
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
  }, [businessInfo, tenant]);

  const html = useMemo(
    () =>
      renderDocumentHtml(
        {
          sections: template.sections,
          theme: template.theme,
          templateName: template.name,
          clientName: null,
        },
        biz,
        { forMiniPreview: true }
      ),
    [template, biz]
  );

  return (
    <View style={styles.container} pointerEvents="none">
      {ready && (
        <WebView
          originWhitelist={['*']}
          source={{ html, baseUrl: 'file:///' }}
          style={styles.webview}
          scrollEnabled={false}
          javaScriptEnabled={true}
          injectedJavaScript={SCROLL_RESET_JS}
          domStorageEnabled={false}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          allowFileAccess
          allowFileAccessFromFileURLs
          backgroundColor="#FFFFFF"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webview: {
    flex: 1,
  },
});
