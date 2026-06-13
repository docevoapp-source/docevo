import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

const ONBOARDING_KEY = 'docevo_onboarding_complete';
const GUEST_KEY = 'docevo_guest_mode';

interface AuthContextValue {
  isLoggedIn: boolean;
  loading: boolean;
  user: User | null;
  session: Session | null;
  guestMode: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (idToken: string, isNewUser: boolean) => Promise<void>;
  sendOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, token: string) => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  continueAsGuest: () => void;
  isOnboarding: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  isLoggedIn: false,
  loading: true,
  user: null,
  session: null,
  guestMode: false,
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signInWithGoogle: async () => {},
  sendOtp: async () => {},
  verifyOtp: async () => {},
  signOut: async () => {},
  completeOnboarding: async () => {},
  continueAsGuest: () => {},
  isOnboarding: false,
});

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [guestMode, setGuestMode] = useState(false);

  useEffect(() => {
    const init = async () => {
      const [sessionResult, obFlag, guestFlag] = await Promise.all([
        supabase.auth.getSession(),
        SecureStore.getItemAsync(ONBOARDING_KEY),
        SecureStore.getItemAsync(GUEST_KEY),
      ]);
      const s = sessionResult.data.session;
      setSession(s);
      setUser(s?.user ?? null);
      setOnboardingComplete(obFlag === 'true');
      setGuestMode(guestFlag === 'true');
      setLoading(false);
    };
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, s) => {
        setSession(s);
        setUser(s?.user ?? null);
      },
    );

    return () => subscription.unsubscribe();
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      Alert.alert('Sign In Failed', error.message);
      throw error;
    }
    setGuestMode(false);
    setOnboardingComplete(true);
    await SecureStore.deleteItemAsync(GUEST_KEY);
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      Alert.alert('Sign Up Failed', error.message);
      throw error;
    }
  }, []);

  const signInWithGoogle = useCallback(async (idToken: string, isNewUser: boolean) => {
    if (isNewUser) setIsOnboarding(true);
    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
    });
    if (error) {
      if (isNewUser) setIsOnboarding(false);
      Alert.alert('Google Sign In Failed', error.message);
      throw error;
    }
    setGuestMode(false);
    await SecureStore.deleteItemAsync(GUEST_KEY);
    if (!isNewUser) {
      setOnboardingComplete(true);
      await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
    }
  }, []);

  const sendOtp = useCallback(async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) {
      Alert.alert('Error', error.message);
      throw error;
    }
  }, []);

  const verifyOtp = useCallback(async (email: string, token: string) => {
    setIsOnboarding(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) {
      setIsOnboarding(false);
      Alert.alert('Verification Failed', error.message);
      throw error;
    }
  }, []);

  const completeOnboarding = useCallback(async () => {
    setOnboardingComplete(true);
    setIsOnboarding(false);
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
  }, []);

  const continueAsGuest = useCallback(() => {
    setGuestMode(true);
    setIsOnboarding(true);
    SecureStore.setItemAsync(GUEST_KEY, 'true').catch(() => {});
  }, []);

  const signOut = useCallback(async () => {
    if (!guestMode) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        Alert.alert('Error', error.message);
      }
    }
    setOnboardingComplete(false);
    setIsOnboarding(false);
    setGuestMode(false);
    await SecureStore.deleteItemAsync(ONBOARDING_KEY);
    await SecureStore.deleteItemAsync(GUEST_KEY);
  }, [guestMode]);

  const isLoggedIn = (!!session || guestMode) && onboardingComplete && !isOnboarding;

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        loading,
        user,
        session,
        guestMode,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        sendOtp,
        verifyOtp,
        signOut,
        completeOnboarding,
        continueAsGuest,
        isOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
