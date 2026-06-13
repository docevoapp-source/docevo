import React, { useEffect, useState } from 'react';
import { Platform, View, ActivityIndicator, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Sentry from '@sentry/react-native';
import { PostHogProvider } from 'posthog-react-native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { TenantProvider } from './src/context/TenantContext';
import { SyncProvider } from './src/context/SyncContext';
import { initDatabase, runMigrations } from './src/services/database';
import { seedTemplatesIfEmpty } from './src/data/photographyPack';
import { seedComponentSystem } from './src/data/componentSeeds';
import { colors } from './src/theme/tokens';
import {
  SENTRY_DSN,
  POSTHOG_API_KEY,
  POSTHOG_HOST,
  SENTRY_ENABLED,
  POSTHOG_ENABLED,
} from './src/config/env';

Sentry.init({
  dsn: SENTRY_DSN,
  tracesSampleRate: 0.2,
  enabled: SENTRY_ENABLED && !__DEV__,
});

if (Platform.OS === 'android') {
  try {
    const NavigationBar = require('expo-navigation-bar');
    NavigationBar.setBackgroundColorAsync('#FFFFFF');
    NavigationBar.setButtonStyleAsync('dark');
  } catch {
    // Native module not available in Expo Go — works in production builds
  }
}

function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initDatabase()
      .then(() => runMigrations())
      .then(() => seedComponentSystem())
      .then(() => seedTemplatesIfEmpty('default'))
      .catch(() => undefined)
      .finally(() => setDbReady(true));
  }, []);

  if (!dbReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.PRIMARY} />
      </View>
    );
  }

  const appContent = (
    <GestureHandlerRootView style={styles.flex}>
      <AuthProvider>
        <TenantProvider>
          <SyncProvider>
            <RootNavigator />
          </SyncProvider>
        </TenantProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );

  if (POSTHOG_ENABLED) {
    return (
      <PostHogProvider
        apiKey={POSTHOG_API_KEY}
        options={{ host: POSTHOG_HOST, disabled: __DEV__ }}
        autocapture={{ captureScreens: false, captureTouches: false }}
      >
        {appContent}
      </PostHogProvider>
    );
  }

  return appContent;
}

export default SENTRY_ENABLED ? Sentry.wrap(App) : App;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.BG,
  },
});
