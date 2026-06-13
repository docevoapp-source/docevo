// ──────────────────────────────────────────────
// Docevo — Auth Stack Navigator
// ──────────────────────────────────────────────
// Onboarding + login flow (S-01 … S-08).
// Phase 1 does not gate the app on auth; this stack
// is registered on the root so every screen is
// reachable and ready for Phase 2 wiring.
// ──────────────────────────────────────────────

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WelcomeScreen from '../screens/Welcome/Welcome';
import IndustrySelectScreen from '../screens/IndustrySelect/IndustrySelect';
import EmailOtpScreen from '../screens/EmailOtp/EmailOtp';
import CreateProfileScreen from '../screens/CreateProfile/CreateProfile';
import BusinessSetupScreen from '../screens/BusinessSetup/BusinessSetup';
import TrialActivatedScreen from '../screens/TrialActivated/TrialActivated';
import LoginScreen from '../screens/Login/Login';
import PasswordResetScreen from '../screens/PasswordReset/PasswordReset';
import type { AuthStackParamList } from '../types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => (
  <Stack.Navigator
    initialRouteName="Welcome"
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="IndustrySelect" component={IndustrySelectScreen} />
    <Stack.Screen name="EmailOtp" component={EmailOtpScreen} />
    <Stack.Screen name="CreateProfile" component={CreateProfileScreen} />
    <Stack.Screen name="BusinessSetup" component={BusinessSetupScreen} />
    <Stack.Screen name="TrialActivated" component={TrialActivatedScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="PasswordReset" component={PasswordResetScreen} />
  </Stack.Navigator>
);
