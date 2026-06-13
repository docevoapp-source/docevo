import React from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { SettingsNavigator } from './SettingsNavigator';
import HomeScreen from '../screens/Home/Home';
import DocumentsScreen from '../screens/Documents/Documents';
import TemplatesScreen from '../screens/Templates/Templates';
import type { MainTabParamList } from '../types';
import { colors, typography } from '../theme/tokens';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<keyof MainTabParamList, { active: IoniconsName; inactive: IoniconsName }> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Documents: { active: 'document-text', inactive: 'document-text-outline' },
  Templates: { active: 'color-palette', inactive: 'color-palette-outline' },
  Settings: { active: 'settings', inactive: 'settings-outline' },
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.PRIMARY,
      tabBarInactiveTintColor: colors.INK_3,
      tabBarLabelStyle: styles.label,
      tabBarStyle: styles.bar,
      tabBarIcon: ({ focused, color }) => {
        const icons = TAB_ICONS[route.name];
        const iconName = focused ? icons.active : icons.inactive;
        return <Ionicons name={iconName} size={22} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Documents" component={DocumentsScreen} />
    <Tab.Screen name="Templates" component={TemplatesScreen} />
    <Tab.Screen name="Settings" component={SettingsNavigator} />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    elevation: 0,
    shadowOpacity: 0,
  },
  label: {
    fontSize: typography.MICRO,
    fontWeight: '500',
  },
});
