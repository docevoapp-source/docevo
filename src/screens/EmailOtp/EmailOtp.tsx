import React, { useCallback, useEffect, useRef, useState } from 'react';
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

import { colors, radii, sizes, spacing } from '../../theme/tokens';
import { DocevoLogo } from '../../components/DocevoLogo';
import { useAuth } from '../../context/AuthContext';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';

const OTP_LENGTH = 6;

const EmailOtpScreen = () => {
  const navigation = useNavigation();
  const {
    sendOtp: sendOtpAuth,
    verifyOtp: verifyOtpAuth,
    signInWithGoogle,
    continueAsGuest,
  } = useAuth();
  const { trigger: triggerGoogle } = useGoogleAuth();

  const [stage, setStage] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(59);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const inputsRef = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (stage !== 'otp') return;
    setCountdown(59);
    const id = setInterval(() => {
      setCountdown((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  const handleSendCode = useCallback(async () => {
    if (!email.trim() || sending) return;
    setSending(true);
    try {
      await sendOtpAuth(email.trim());
      setStage('otp');
      setTimeout(() => inputsRef.current[0]?.focus(), 100);
    } catch {
      // Alert shown by AuthContext
    } finally {
      setSending(false);
    }
  }, [email, sending, sendOtpAuth]);

  const handleOtpChange = useCallback((value: string, index: number) => {
    const digit = value.replace(/[^0-9]/g, '').slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }, []);

  const handleOtpKeyPress = useCallback(
    (key: string, index: number) => {
      if (key === 'Backspace' && !otp[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    },
    [otp],
  );

  const handleVerify = useCallback(async () => {
    const token = otp.join('');
    if (token.length !== OTP_LENGTH || verifying) return;
    setVerifying(true);
    try {
      await verifyOtpAuth(email.trim(), token);
      (navigation.navigate as (screen: string) => void)('CreateProfile');
    } catch {
      // Alert shown by AuthContext
    } finally {
      setVerifying(false);
    }
  }, [otp, email, verifying, verifyOtpAuth, navigation]);

  const handleGoogleSignIn = useCallback(async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const idToken = await triggerGoogle();
      if (idToken) {
        await signInWithGoogle(idToken, true);
        (navigation.navigate as (screen: string) => void)('CreateProfile');
      }
    } catch {
      // Alert shown by AuthContext
    } finally {
      setGoogleLoading(false);
    }
  }, [googleLoading, triggerGoogle, signInWithGoogle, navigation]);

  const handleSkipEmail = useCallback(() => {
    continueAsGuest();
    (navigation.navigate as (screen: string) => void)('CreateProfile');
  }, [continueAsGuest, navigation]);

  const formatCountdown = (s: number): string =>
    `00:${s < 10 ? `0${s}` : s}`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Top Bar ── */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={24} color={colors.INK} />
          </TouchableOpacity>
          <DocevoLogo size={24} />
        </View>
        <View style={styles.progressPill}>
          <Text style={styles.progressText}>Step 2 of 4</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {stage === 'email' ? (
          <>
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
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>
                Enter your email to get started, or choose another sign-in
                option.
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

              {/* Send Code */}
              <TouchableOpacity
                style={[styles.primaryButton, sending && styles.buttonDisabled]}
                activeOpacity={0.9}
                onPress={handleSendCode}
                disabled={sending}
                accessibilityRole="button"
                accessibilityLabel="Send Code"
              >
                <Text style={styles.primaryButtonText}>
                  {sending ? 'Sending…' : 'Send Code'}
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
                  googleLoading && styles.buttonDisabled,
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

            {/* ── Bottom links ── */}
            <View style={styles.bottomLinks}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleSkipEmail}
                accessibilityRole="button"
                accessibilityLabel="Continue without email"
              >
                <Text style={styles.skipText}>Continue without email</Text>
              </TouchableOpacity>

              <View style={styles.secureRow}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={16}
                  color={colors.INK_3}
                />
                <Text style={styles.secureText}>
                  Your data is encrypted and secure.
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            {/* ── OTP Header ── */}
            <View style={styles.headerBlock}>
              <View style={styles.logoBadge}>
                <Ionicons name="mail-open-outline" size={26} color="#FFFFFF" />
              </View>
              <Text style={styles.title}>Check your inbox</Text>
              <Text style={styles.subtitle}>
                We&apos;ve sent a 6-digit verification code to{' '}
                <Text style={styles.emailStrong}>{email}</Text>
              </Text>
            </View>

            {/* ── OTP Card ── */}
            <View style={styles.card}>
              <View style={styles.otpRow}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(el) => {
                      inputsRef.current[index] = el;
                    }}
                    style={[
                      styles.otpBox,
                      digit ? styles.otpBoxFilled : undefined,
                    ]}
                    value={digit}
                    onChangeText={(v) => handleOtpChange(v, index)}
                    onKeyPress={({ nativeEvent }) =>
                      handleOtpKeyPress(nativeEvent.key, index)
                    }
                    keyboardType="number-pad"
                    maxLength={1}
                    textAlign="center"
                    accessibilityLabel={`OTP digit ${index + 1}`}
                  />
                ))}
              </View>

              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  verifying && styles.buttonDisabled,
                ]}
                activeOpacity={0.9}
                onPress={handleVerify}
                disabled={verifying}
                accessibilityRole="button"
                accessibilityLabel="Verify and Continue"
              >
                <Text style={styles.primaryButtonText}>
                  {verifying ? 'Verifying…' : 'Verify & Continue'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* ── Resend ── */}
            <View style={styles.resendBlock}>
              <Text style={styles.resendPrompt}>
                Didn&apos;t receive the code?
              </Text>
              {countdown > 0 ? (
                <Text style={styles.resendDisabled}>
                  Resend code in{' '}
                  <Text style={styles.countdown}>
                    {formatCountdown(countdown)}
                  </Text>
                </Text>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    setCountdown(59);
                    sendOtpAuth(email.trim()).catch(() => {});
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Resend code"
                >
                  <Text style={styles.resendActive}>Resend code</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setStage('email')}
                style={styles.changeEmailTouchable}
                accessibilityRole="button"
                accessibilityLabel="Change email address"
              >
                <Text style={styles.changeEmail}>Change email address</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default EmailOtpScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },

  // Top bar
  topBar: {
    height: sizes.APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.BASE,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPill: {
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS,
    backgroundColor: '#E1E2E4',
    borderRadius: radii.PILL,
  },
  progressText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: colors.INK_3,
  },

  // Scroll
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
  emailStrong: {
    fontWeight: '600',
    color: colors.INK,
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
  buttonDisabled: {
    opacity: 0.7,
  },

  // Divider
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

  // Google button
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

  // Bottom links
  bottomLinks: {
    marginTop: spacing.XL,
    alignItems: 'center',
    gap: spacing.LG,
  },
  skipText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  secureText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: colors.INK_3,
  },

  // OTP
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.BASE,
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C4C5D8',
    backgroundColor: 'rgba(248,249,251,0.5)',
    fontSize: 24,
    fontWeight: '600',
    color: colors.INK,
  },
  otpBoxFilled: {
    borderColor: colors.PRIMARY_CONTAINER,
    backgroundColor: colors.SURFACE,
  },

  // Resend
  resendBlock: {
    marginTop: spacing.XL,
    alignItems: 'center',
    gap: spacing.SM,
  },
  resendPrompt: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK_3,
  },
  resendDisabled: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: colors.INK_3,
  },
  countdown: {
    fontWeight: '700',
    color: colors.PRIMARY,
  },
  resendActive: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  changeEmailTouchable: {
    marginTop: spacing.SM,
  },
  changeEmail: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
});
