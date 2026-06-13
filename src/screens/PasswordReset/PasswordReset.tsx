import React, { useState } from 'react';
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

import { colors, radii, spacing } from '../../theme/tokens';
import { DocevoLogo } from '../../components/DocevoLogo';
import { supabase } from '../../services/supabase';

const PasswordResetScreen = () => {
  const navigation = useNavigation();

  const [email, setEmail] = useState('');
  const [focused, setFocused] = useState(false);
  const [sent, setSent] = useState(false);

  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!email.trim() || sending) return;
    setSending(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) {
        Alert.alert('Error', error.message);
      } else {
        setSent(true);
      }
    } catch {
      Alert.alert('Error', 'Something went wrong.');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={28} color={colors.INK} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Logo ── */}
        <View style={styles.logoRow}>
          <View style={styles.logoTile}>
            <DocevoLogo
              size={36}
              showWordmark={false}
              markColor="#FFFFFF"
              accentColor="rgba(255,255,255,0.6)"
            />
          </View>
        </View>

        {/* ── Title ── */}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Enter your email to receive a recovery code and regain access to
            your documents.
          </Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          <View style={styles.field}>
            <Text style={styles.label}>Email Address</Text>
            <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={focused ? colors.PRIMARY : '#747687'}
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
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, sent && styles.primaryButtonSent]}
            activeOpacity={0.9}
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel="Send Reset Link"
          >
            {sent ? (
              <Ionicons name="checkmark-circle" size={22} color={colors.SURFACE} />
            ) : (
              <Text style={styles.primaryButtonText}>Send Reset Link</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Footer ── */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Remember your password?{' '}
            <Text style={styles.footerLink} onPress={() => navigation.goBack()}>
              Sign In
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PasswordResetScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },

  // Header
  header: {
    height: 64,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    justifyContent: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.XL,
    paddingBottom: spacing.XL,
  },

  // Logo
  logoRow: {
    alignItems: 'center',
    marginBottom: spacing.XXL,
  },
  logoTile: {
    width: 80,
    height: 80,
    borderRadius: radii.SHEET,
    backgroundColor: colors.PRIMARY_CONTAINER,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 4,
  },

  // Title
  titleBlock: {
    alignItems: 'center',
    marginBottom: spacing.XXL,
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.24,
    color: colors.INK,
    marginBottom: spacing.SM,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK_2,
    textAlign: 'center',
    paddingHorizontal: spacing.BASE,
  },

  // Card
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.3)',
    gap: spacing.LG,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
  },
  field: {
    gap: spacing.SM,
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
    backgroundColor: colors.SURFACE,
    paddingHorizontal: spacing.BASE,
  },
  inputRowFocused: {
    borderColor: colors.PRIMARY,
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
  primaryButton: {
    width: '100%',
    height: 50,
    backgroundColor: colors.PRIMARY,
    borderRadius: radii.INPUT,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
  },
  primaryButtonSent: {
    backgroundColor: colors.SUCCESS,
  },
  primaryButtonText: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.SURFACE,
  },

  // Footer
  footer: {
    marginTop: 'auto',
    paddingTop: spacing.LG,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK_2,
  },
  footerLink: {
    fontWeight: '600',
    color: colors.PRIMARY,
  },
});
