import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { MainTabNavigator } from './MainTabNavigator';
import { AuthNavigator } from './AuthNavigator';

import EditorScreen from '../screens/Editor/Editor';
import PreviewScreen from '../screens/Preview/Preview';
import DocumentWizardScreen from '../screens/DocumentWizard/DocumentWizard';
import ShareSheetScreen from '../screens/ShareSheet/ShareSheet';
import DocumentInfoScreen from '../screens/DocumentInfo/DocumentInfo';
import TemplatePreviewScreen from '../screens/TemplatePreview/TemplatePreview';
import TemplateEditorScreen from '../screens/TemplateEditor/TemplateEditor';
import ThemeGalleryScreen from '../screens/ThemeGallery/ThemeGallery';
import NotificationsScreen from '../screens/Notifications/Notifications';

import { colors } from '../theme/tokens';
import { OfflineBanner } from '../components/OfflineBanner';
import type { RootStackParamList } from '../types';

type RootStackWithAuth = RootStackParamList & { AuthFlow: undefined };

const Stack = createNativeStackNavigator<RootStackWithAuth>();

export const RootNavigator = () => {
  const { isLoggedIn, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaProvider>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.PRIMARY} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <OfflineBanner />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isLoggedIn ? (
            <>
              <Stack.Screen name="MainTabs" component={MainTabNavigator} />
              <Stack.Screen name="DocumentWizard" component={DocumentWizardScreen} />
              <Stack.Screen name="Editor" component={EditorScreen} />
              <Stack.Screen name="Preview" component={PreviewScreen} />
              <Stack.Screen
                name="ShareSheet"
                component={ShareSheetScreen}
                options={{ presentation: 'transparentModal', animation: 'fade' }}
              />
              <Stack.Screen name="TemplatePreview" component={TemplatePreviewScreen} />
              <Stack.Screen name="TemplateEditor" component={TemplateEditorScreen} />
              <Stack.Screen name="ThemeGallery" component={ThemeGalleryScreen} />
              <Stack.Screen name="DocumentInfo" component={DocumentInfoScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
            </>
          ) : (
            <Stack.Screen name="AuthFlow" component={AuthNavigator} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.BG,
  },
});
