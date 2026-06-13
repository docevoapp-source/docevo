import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../context/AuthContext';
import { colors, radii, spacing } from '../../theme/tokens';
import { DocevoLogo } from '../../components/DocevoLogo';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';

const LoginScreen = () => {
  const navigation = useNavigation();
  const { signInWithEmail, signInWithGoogle } = useAuth();
  const { trigger: triggerGoogle } = useGoogleAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim() || submitting) return;
    setSubmitting(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch {
      // Alert already shown by AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = useCallback(async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const idToken = await triggerGoogle();
      if (idToken) {
        await signInWithGoogle(idToken, false);
      }
    } catch {
      // Alert shown by AuthContext
    } finally {
      setGoogleLoading(false);
    }
  }, [googleLoading, triggerGoogle, signInWithGoogle]);

  const handleForgotPassword = () => {
    (navigation as any).navigate('PasswordReset');
  };

  const handleCreateAccount = () => {
    (navigation as any).navigate('IndustrySelect');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header ── */}
        <View style={styles.headerBlock}>
          <View style={styles.logoBadge}>
            <DocevoLogo
              size={26}
              showWordmark={false}
              markColor="#FFFFFF"
              accentColor="rgba(255,255,255,0.6)"
            />
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Manage your business documents with ease and precision.
          </Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="#747687"
                style={styles.leadingIcon}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="name@company.com"
                placeholderTextColor={colors.BORDER}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.field}>
            <View style={styles.passwordLabelRow}>
              <Text style={styles.label}>Password</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleForgotPassword}
                accessibilityRole="button"
                accessibilityLabel="Forgot password"
              >
                <Text style={styles.forgotLink}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputRow}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#747687"
                style={styles.leadingIcon}
              />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.BORDER}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword((prev) => !prev)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#747687"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Sign In */}
          <TouchableOpacity
            style={[styles.primaryButton, submitting && { opacity: 0.7 }]}
            activeOpacity={0.9}
            onPress={handleSignIn}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Sign In"
          >
            <Text style={styles.primaryButtonText}>
              {submitting ? 'Signing in…' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google */}
          <TouchableOpacity
            style={[
              styles.secondaryButton,
              googleLoading && { opacity: 0.7 },
            ]}
            activeOpacity={0.85}
            onPress={handleGoogleSignIn}
            disabled={googleLoading}
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
          >
            <Ionicons name="logo-google" size={20} color="#DB4437" />
            <Text style={styles.secondaryButtonText}>
              {googleLoading ? 'Signing in…' : 'Continue with Google'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Footer ── */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            New here?{' '}
            <Text style={styles.footerLink} onPress={handleCreateAccount}>
              Create account
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingBottom: spacing.XL,
  },

  // Header
  headerBlock: {
    marginTop: spacing.XXL,
    marginBottom: spacing.XL,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: radii.INPUT,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.LG,
    shadowColor: colors.PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    letterSpacing: -0.64,
    color: colors.INK,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.INK_2,
    marginTop: spacing.SM,
  },

  // Card
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  field: {
    gap: spacing.SM,
    marginBottom: spacing.BASE,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_2,
    marginLeft: spacing.XS,
    letterSpacing: 0.12,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: spacing.XS,
  },
  forgotLink: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.PRIMARY,
    letterSpacing: 0.12,
  },
  inputRow: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: radii.INPUT,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: spacing.BASE,
  },
  leadingIcon: {
    marginRight: spacing.MD,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.INK,
    padding: 0,
  },
  eyeButton: {
    paddingLeft: spacing.SM,
    minWidth: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
    height: 44,
  },

  // Buttons
  primaryButton: {
    width: '100%',
    height: 50,
    backgroundColor: colors.PRIMARY,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.BASE,
    shadowColor: colors.PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.SURFACE,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.XL,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(196,197,216,0.4)',
  },
  dividerText: {
    paddingHorizontal: spacing.BASE,
    fontSize: 12,
    fontWeight: '600',
    color: '#747687',
    letterSpacing: 0.12,
  },
  secondaryButton: {
    width: '100%',
    height: 50,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.MD,
  },
  secondaryButtonText: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.INK,
  },

  // Footer
  footer: {
    marginTop: 'auto',
    paddingTop: spacing.LG,
    paddingBottom: spacing.SM,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK_2,
  },
  footerLink: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.PRIMARY,
    marginLeft: spacing.XS,
  },
});
