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
import { useAuth } from '../../context/AuthContext';
import { useTenantContext } from '../../context/TenantContext';
import { supabase } from '../../services/supabase';
import { generateId, linkLocalToCloud, saveTenant } from '../../services/database';
import type { Tenant } from '../../types';

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'phone-pad' | 'url';
}

const Field = ({ label, value, onChangeText, placeholder, keyboardType = 'default' }: FieldProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
      <TextInput
        style={[styles.input, focused && styles.inputFocused]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.BORDER}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'url' ? 'none' : 'sentences'}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
};

const BusinessSetupScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { refreshTenant } = useTenantContext();

  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [taxId, setTaxId] = useState('');
  const [website, setWebsite] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async () => {
    if (!businessName.trim() || submitting) return;
    setSubmitting(true);
    try {
      const tenantId = generateId();
      const now = new Date().toISOString();
      const trialEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      const tenant: Tenant = {
        id: tenantId,
        name: businessName.trim(),
        industryPackId: 'photography',
        ownerName: user?.user_metadata?.full_name ?? '',
        email: user?.email ?? '',
        phone: phone.trim(),
        city: city.trim(),
        address: '',
        gstNo: taxId.trim(),
        panNo: '',
        logoUri: '',
        brandColor: '#003FD7',
        defaultThemeJson: JSON.stringify({ presetId: 'modern' }),
        plan: 'trial',
        trialEndsAt: trialEnd,
        createdAt: now,
        updatedAt: now,
      };

      await saveTenant(tenant);
      await linkLocalToCloud(tenantId);
      refreshTenant();

      try {
        await supabase.from('tenants').upsert({
          id: tenantId,
          name: tenant.name,
          industry_pack_id: tenant.industryPackId,
          owner_name: tenant.ownerName,
          email: tenant.email,
          phone: tenant.phone,
          city: tenant.city,
          address: tenant.address,
          gst_no: tenant.gstNo,
          pan_no: tenant.panNo,
          logo_uri: tenant.logoUri,
          brand_color: tenant.brandColor,
          default_theme_json: tenant.defaultThemeJson,
          plan: tenant.plan,
          trial_ends_at: tenant.trialEndsAt,
          created_at: tenant.createdAt,
          updated_at: tenant.updatedAt,
        });

        if (user) {
          await supabase.from('tenant_members').upsert({
            id: generateId(),
            tenant_id: tenantId,
            user_id: user.id,
            role: 'owner',
            created_at: now,
            updated_at: now,
          });
        }
      } catch {
        // Cloud upsert can fail offline — sync will retry later
      }

      (navigation as any).navigate('TrialActivated');
    } catch {
      Alert.alert('Error', 'Failed to set up business.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <DocevoLogo size={24} />
        <Text style={styles.phaseLabel}>SETUP PHASE</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Step Indicator ── */}
        <View style={styles.stepBlock}>
          <View style={styles.stepLabelsRow}>
            <Text style={styles.stepLabelActive}>Step 4 of 4</Text>
            <Text style={styles.stepLabelSubtle}>Finalizing Profile</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
        </View>

        {/* ── Hero ── */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Tell us about your business</Text>
          <Text style={styles.heroSubtitle}>
            This information will be used to customize your document templates
            and billing profiles.
          </Text>
        </View>

        {/* ── Form Card ── */}
        <View style={styles.card}>
          <Field
            label="Business Name"
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="e.g. Acme Corp"
          />
          <View style={styles.twoCol}>
            <View style={styles.colItem}>
              <Field
                label="City"
                value={city}
                onChangeText={setCity}
                placeholder="San Francisco"
              />
            </View>
            <View style={styles.colItem}>
              <Field
                label="Phone"
                value={phone}
                onChangeText={setPhone}
                placeholder="+1 (555) 000-0000"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Accordion */}
          <View style={styles.accordion}>
            <TouchableOpacity
              style={styles.accordionHeader}
              activeOpacity={0.7}
              onPress={() => setExpanded((prev) => !prev)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel="Add more details"
            >
              <View style={styles.accordionTitleRow}>
                <Ionicons name="add-circle-outline" size={18} color={colors.INK_3} />
                <Text style={styles.accordionTitle}>
                  Add more details (Logo, GST, etc.)
                </Text>
              </View>
              <Ionicons
                name={expanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.INK_3}
              />
            </TouchableOpacity>

            {expanded && (
              <View style={styles.accordionContent}>
                <View style={styles.field}>
                  <Text style={styles.label}>Business Logo</Text>
                  <TouchableOpacity style={styles.uploadBox} activeOpacity={0.7}>
                    <Ionicons name="cloud-upload-outline" size={24} color={colors.INK_3} />
                    <Text style={styles.uploadText}>Click to upload PNG or JPG</Text>
                  </TouchableOpacity>
                </View>
                <Field
                  label="GST / Tax Identification Number"
                  value={taxId}
                  onChangeText={setTaxId}
                  placeholder="Optional"
                />
                <Field
                  label="Website URL"
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="https://example.com"
                  keyboardType="url"
                />
              </View>
            )}
          </View>
        </View>

        {/* ── Actions ── */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.primaryButton, submitting && { opacity: 0.7 }]}
            activeOpacity={0.9}
            onPress={handleFinish}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Finish Setup"
          >
            <Text style={styles.primaryButtonText}>
              {submitting ? 'Setting up…' : 'Finish Setup'}
            </Text>
            {!submitting && <Ionicons name="chevron-forward" size={20} color={colors.SURFACE} />}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.skipButton}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('TrialActivated')}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Skip for now"
          >
            <Text style={styles.skipText}>Skip for now</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.INK_3} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default BusinessSetupScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },

  // Header
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER,
    backgroundColor: colors.SURFACE,
  },

  phaseLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 1.5,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.XL,
    paddingBottom: spacing.XL,
    gap: spacing.LG,
  },

  // Step indicator
  stepBlock: {
    gap: spacing.SM,
  },
  stepLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepLabelActive: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.PRIMARY,
    letterSpacing: 0.12,
  },
  stepLabelSubtle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 0.12,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#E7E8EA',
    borderRadius: radii.PILL,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '100%',
    backgroundColor: colors.PRIMARY,
  },

  // Hero
  hero: {
    gap: spacing.SM,
    paddingTop: spacing.BASE,
  },
  heroTitle: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    letterSpacing: -0.64,
    color: colors.INK,
  },
  heroSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.INK_3,
  },

  // Card
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.INPUT,
    padding: 20, // sizes.CARD_PADDING
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
    gap: spacing.LG,
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.BASE,
  },
  colItem: {
    flex: 1,
  },

  // Field
  field: {
    gap: spacing.SM,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: 0.12,
  },
  labelFocused: {
    color: colors.PRIMARY,
  },
  input: {
    height: 50,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    fontSize: 14,
    color: colors.INK,
  },
  inputFocused: {
    borderColor: colors.PRIMARY,
  },

  // Accordion
  accordion: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(196,197,216,0.3)',
    paddingTop: spacing.BASE,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.SM,
    minHeight: 44,
  },
  accordionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    flex: 1,
  },
  accordionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 0.12,
  },
  accordionContent: {
    paddingTop: spacing.LG,
    paddingBottom: spacing.SM,
    gap: spacing.BASE,
  },
  uploadBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.BORDER,
    borderRadius: radii.INPUT,
    paddingVertical: spacing.LG,
    paddingHorizontal: spacing.BASE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
  },
  uploadText: {
    fontSize: 14,
    color: colors.INK_3,
  },

  // Actions
  actions: {
    alignItems: 'center',
    gap: spacing.BASE,
    paddingTop: spacing.SM,
  },
  primaryButton: {
    width: '100%',
    height: 50,
    backgroundColor: colors.PRIMARY,
    borderRadius: radii.PILL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.SURFACE,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    paddingVertical: spacing.SM,
    minHeight: 44,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
  },
});
