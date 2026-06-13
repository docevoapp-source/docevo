import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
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

import { colors, radii, sizes, spacing, typography } from '../../theme/tokens';
import { DocevoLogo } from '../../components/DocevoLogo';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';

// ── Password strength ─────────────────────────

interface Strength {
  score: number; // 0..4
  label: string;
  color: string;
}

const evaluateStrength = (password: string): Strength => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: 'Weak password', color: colors.DANGER };
  if (score === 2) return { score, label: 'Fair password', color: colors.WARNING };
  if (score === 3) return { score, label: 'Good password', color: colors.SUCCESS };
  return { score, label: 'Strong password', color: colors.SUCCESS };
};

// ── Create Profile Screen ─────────────────────

const CreateProfileScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  const googleName =
    user?.user_metadata?.full_name ??
    user?.user_metadata?.name ??
    '';

  const [fullName, setFullName] = useState(googleName);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => evaluateStrength(password), [password]);

  const handleContinue = useCallback(async () => {
    if (!fullName.trim() || submitting) return;
    setSubmitting(true);
    try {
      if (user) {
        const updates: Record<string, unknown> = {
          data: { full_name: fullName.trim() },
        };
        if (password.trim()) {
          (updates as Record<string, unknown>)['password'] = password;
        }
        await supabase.auth.updateUser(updates);
        await supabase.from('users').upsert({
          id: user.id,
          full_name: fullName.trim(),
          avatar_url: '',
          updated_at: new Date().toISOString(),
        });
      }

      (navigation.navigate as (screen: string) => void)('BusinessSetup');
    } catch {
      Alert.alert('Error', 'Failed to save profile.');
    } finally {
      setSubmitting(false);
    }
  }, [fullName, password, submitting, user, navigation]);

  const togglePassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Header ───────────────────────────── */}
      <View style={styles.header}>
        <DocevoLogo size={24} />
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={24} color={colors.INK_2} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Step Indicator ─────────────────── */}
        <View style={styles.stepBlock}>
          <View style={styles.stepLabelsRow}>
            <Text style={styles.stepLabel}>STEP 3 OF 4</Text>
            <Text style={styles.stepLabelActive}>PROFILE SETUP</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.segment, styles.segmentDim]} />
            <View style={[styles.segment, styles.segmentDim]} />
            <View style={[styles.segment, styles.segmentActive]} />
            <View style={[styles.segment, styles.segmentEmpty]} />
          </View>
        </View>

        {/* ── Card ───────────────────────────── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>Create your profile</Text>
            <Text style={styles.subtitle}>
              Tell us who you are and secure your account with a strong password.
            </Text>
          </View>

          {/* Full Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Jonathan Doe"
              placeholderTextColor="#C4C5D8"
            />
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                placeholderTextColor="#C4C5D8"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={togglePassword}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.INK_2}
                />
              </TouchableOpacity>
            </View>

            {/* Strength meter */}
            <View style={styles.strengthBlock}>
              <View style={styles.strengthBars}>
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.strengthBar,
                      {
                        backgroundColor:
                          i < strength.score ? strength.color : '#C4C5D8',
                      },
                    ]}
                  />
                ))}
              </View>
              {password.length > 0 && (
                <View style={styles.strengthLabelRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={strength.color}
                  />
                  <Text style={styles.strengthLabel}>{strength.label}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Continue */}
          <TouchableOpacity
            style={[styles.primaryButton, submitting && { opacity: 0.7 }]}
            activeOpacity={0.9}
            onPress={handleContinue}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Continue"
          >
            <Text style={styles.primaryButtonText}>
              {submitting ? 'Saving…' : 'Continue'}
            </Text>
            {!submitting && <Ionicons name="arrow-forward" size={20} color={colors.SURFACE} />}
          </TouchableOpacity>
        </View>

        {/* ── Aesthetic Workspace Banner ──────── */}
        <View style={styles.workspaceBanner}>
          <View style={styles.workspaceBannerOverlay} />
          <View style={styles.workspaceBannerInner}>
            <View style={styles.workspaceSkeleton1} />
            <View style={styles.workspaceSkeleton2} />
            <View style={styles.workspaceSkeleton3} />
          </View>
          <View style={styles.workspaceGradient}>
            <Text style={styles.workspaceCaption}>Curating your workspace experience...</Text>
          </View>
        </View>

        {/* ── Footer help ────────────────────── */}
        <View style={styles.footer}>
          <Text style={styles.footerPrompt}>Need help setting up?</Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity accessibilityRole="link">
              <Text style={styles.footerLink}>Support Center</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="link">
              <Text style={styles.footerLink}>Privacy Policy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CreateProfileScreen;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },

  // Header
  header: {
    height: sizes.APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.XL,
    paddingBottom: spacing.XL,
  },

  // Step indicator
  stepBlock: {
    gap: spacing.SM,
    marginBottom: spacing.XXL,
  },
  stepLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepLabel: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: colors.INK_3,
  },
  stepLabelActive: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '700',
    color: colors.PRIMARY,
  },
  progressTrack: {
    flexDirection: 'row',
    gap: spacing.SM,
    height: 6,
  },
  segment: {
    flex: 1,
    height: '100%',
    borderRadius: radii.PILL,
  },
  segmentDim: {
    backgroundColor: colors.PRIMARY,
    opacity: 0.2,
  },
  segmentActive: {
    backgroundColor: colors.PRIMARY,
  },
  segmentEmpty: {
    backgroundColor: '#E1E2E4',
  },

  // Card
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: sizes.CARD_PADDING,
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
    gap: spacing.LG,
  },
  cardHeader: {
    gap: spacing.SM,
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.24,
    color: colors.INK,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK_2,
  },

  // Fields
  field: {
    gap: spacing.SM,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: colors.INK_2,
    marginLeft: spacing.XS,
  },
  input: {
    height: sizes.INPUT_HEIGHT,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: '#C4C5D8',
    backgroundColor: colors.SURFACE,
    fontSize: 14,
    color: colors.INK,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.INPUT_HEIGHT,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: '#C4C5D8',
    backgroundColor: colors.SURFACE,
    paddingHorizontal: spacing.BASE,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: colors.INK,
  },
  eyeButton: {
    paddingLeft: spacing.SM,
    height: '100%',
    justifyContent: 'center',
  },

  // Strength
  strengthBlock: {
    marginTop: spacing.SM,
    gap: spacing.SM,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 6,
    height: 4,
  },
  strengthBar: {
    flex: 1,
    height: '100%',
    borderRadius: radii.PILL,
  },
  strengthLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  strengthLabel: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    color: colors.INK,
  },

  // Button
  primaryButton: {
    marginTop: spacing.XS,
    width: '100%',
    height: sizes.BUTTON_HEIGHT,
    backgroundColor: colors.PRIMARY_CONTAINER,
    borderRadius: radii.PILL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    shadowColor: colors.PRIMARY_CONTAINER,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.SURFACE,
  },

  // Workspace aesthetic banner (replaces the image from HTML)
  workspaceBanner: {
    marginTop: spacing.XL,
    height: 160,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.2)',
    backgroundColor: '#EEF0F4',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  workspaceBannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#E8EBF0',
  },
  workspaceBannerInner: {
    position: 'absolute',
    top: 24,
    left: 24,
    right: 24,
    gap: spacing.SM,
  },
  workspaceSkeleton1: {
    height: 12,
    width: '60%',
    backgroundColor: '#D4D8E2',
    borderRadius: 6,
  },
  workspaceSkeleton2: {
    height: 8,
    width: '80%',
    backgroundColor: '#DCE0E8',
    borderRadius: 4,
  },
  workspaceSkeleton3: {
    height: 8,
    width: '45%',
    backgroundColor: '#DCE0E8',
    borderRadius: 4,
  },
  workspaceGradient: {
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.MD,
    backgroundColor: 'rgba(25,28,30,0.4)',
  },
  workspaceCaption: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },

  // Footer
  footer: {
    marginTop: spacing.XXL,
    alignItems: 'center',
    gap: spacing.BASE,
    paddingBottom: spacing.LG,
  },
  footerPrompt: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK_3,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: spacing.LG + spacing.SM,
  },
  footerLink: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
});
