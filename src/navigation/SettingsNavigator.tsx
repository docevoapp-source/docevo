// ──────────────────────────────────────────────
// Docevo — Settings Stack Navigator
// ──────────────────────────────────────────────
// Nested stack inside the Settings tab.
// ──────────────────────────────────────────────

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SettingsHubScreen from '../screens/Settings/Settings';
import BusinessProfileScreen from '../screens/BusinessProfile/BusinessProfile';
import BrandingScreen from '../screens/Branding/Branding';
import DocumentDefaultsScreen from '../screens/DocumentDefaults/DocumentDefaults';
import TeamMembersScreen from '../screens/TeamMembers/TeamMembers';
import PlanBillingScreen from '../screens/PlanBilling/PlanBilling';
import DataBackupScreen from '../screens/DataBackup/DataBackup';
import SecurityScreen from '../screens/Security/Security';
import HelpAboutScreen from '../screens/HelpAbout/HelpAbout';
import type { SettingsStackParamList } from '../types';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export const SettingsNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="SettingsHub" component={SettingsHubScreen} />
    <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
    <Stack.Screen name="Branding" component={BrandingScreen} />
    <Stack.Screen name="DocumentDefaults" component={DocumentDefaultsScreen} />
    <Stack.Screen name="TeamMembers" component={TeamMembersScreen} />
    <Stack.Screen name="PlanBilling" component={PlanBillingScreen} />
    <Stack.Screen name="DataBackup" component={DataBackupScreen} />
    <Stack.Screen name="Security" component={SecurityScreen} />
    <Stack.Screen name="HelpAbout" component={HelpAboutScreen} />
  </Stack.Navigator>
);
