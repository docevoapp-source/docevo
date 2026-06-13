import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import {
  colors,
  typography,
  spacing,
  radii,
  sizes,
  shadows,
} from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';
import { useTenantContext } from '../../context/TenantContext';
import { generateId } from '../../services/database';
import { ImagePickerSheet } from '../TemplateEditor/components/ImagePickerSheet';
import { saveImageLocally } from '../../services/imageStorage';
import type { Tenant } from '../../types';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface FormState {
  businessName: string;
  owner: string;
  phone: string;
  email: string;
  address: string;
  cityState: string;
  gstNo: string;
  panNo: string;
}

const tenantToForm = (tenant: Tenant | null): FormState => ({
  businessName: tenant?.name ?? '',
  owner: tenant?.ownerName ?? '',
  phone: tenant?.phone ?? '',
  email: tenant?.email ?? '',
  address: tenant?.address ?? '',
  cityState: tenant?.city ?? '',
  gstNo: tenant?.gstNo ?? '',
  panNo: tenant?.panNo ?? '',
});

// ── Sub-components ────────────────────────────

interface LogoCardProps {
  logoUri: string | null;
  businessName: string;
  onChange: () => void;
  onRemove: () => void;
}

const LogoCard = ({ logoUri, businessName, onChange, onRemove }: LogoCardProps) => {
  const initials = businessName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();

  return (
    <View style={styles.logoCard}>
      <View style={styles.logoAvatarWrap}>
        {logoUri ? (
          <Image source={{ uri: logoUri }} style={styles.logoImage} />
        ) : (
          <View style={styles.logoPlaceholder}>
            {initials ? (
              <Text style={styles.logoInitials}>{initials}</Text>
            ) : (
              <Ionicons name="business" size={32} color={colors.PRIMARY} />
            )}
          </View>
        )}
        <TouchableOpacity
          style={styles.cameraButton}
          onPress={onChange}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Upload logo"
        >
          <Ionicons name="camera" size={14} color={colors.SURFACE} />
        </TouchableOpacity>
      </View>
      <View style={styles.logoInfo}>
        <Text style={styles.logoTitle}>Business Logo</Text>
        <Text style={styles.logoSubtitle}>
          {logoUri ? 'Tap the camera icon to change' : 'Add your brand logo'}
        </Text>
        <View style={styles.logoActions}>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={onChange}
            activeOpacity={0.7}
          >
            <Ionicons name="cloud-upload-outline" size={16} color={colors.PRIMARY} />
            <Text style={styles.uploadButtonText}>
              {logoUri ? 'Change' : 'Upload'}
            </Text>
          </TouchableOpacity>
          {logoUri ? (
            <TouchableOpacity
              style={styles.removeButton}
              onPress={onRemove}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={16} color={colors.DANGER} />
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </View>
  );
};

interface SectionHeaderProps {
  icon: IoniconsName;
  title: string;
}

const SectionHeader = ({ icon, title }: SectionHeaderProps) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionIconBox}>
      <Ionicons name={icon} size={18} color={colors.PRIMARY} />
    </View>
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  leadingIcon?: IoniconsName;
  trailingIcon?: IoniconsName;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  autoCapitalize?: React.ComponentProps<typeof TextInput>['autoCapitalize'];
}

const Field = ({
  label,
  value,
  onChangeText,
  placeholder,
  leadingIcon,
  trailingIcon,
  keyboardType,
  autoCapitalize,
}: FieldProps) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={styles.inputWrap}>
      {leadingIcon != null && (
        <Ionicons
          name={leadingIcon}
          size={20}
          color={colors.INK_3}
          style={styles.leadingIcon}
        />
      )}
      <TextInput
        style={[
          styles.input,
          leadingIcon != null && styles.inputWithLeading,
          trailingIcon != null && styles.inputWithTrailing,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.INK_3}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
      {trailingIcon != null && (
        <Ionicons
          name={trailingIcon}
          size={20}
          color={colors.INK_3}
          style={styles.trailingIcon}
        />
      )}
    </View>
  </View>
);

interface StatusChipProps {
  label: string;
  tint: string;
  icon: IoniconsName;
}

const StatusChip = ({ label, tint, icon }: StatusChipProps) => (
  <View style={[styles.chip, { backgroundColor: `${tint}1A` }]}>
    <Ionicons name={icon} size={14} color={tint} />
    <Text style={[styles.chipText, { color: tint }]}>{label}</Text>
  </View>
);

// ── Screen ────────────────────────────────────

const BusinessProfile = () => {
  const navigation = useNavigation();
  const { tenant, updateTenant } = useTenantContext();
  const [form, setForm] = useState<FormState>(tenantToForm(tenant));
  const [logoUri, setLogoUri] = useState<string | null>(tenant?.logoUri || null);
  const [imagePickerVisible, setImagePickerVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(tenantToForm(tenant));
    setLogoUri(tenant?.logoUri || null);
  }, [tenant]);

  const setField = useCallback(
    (key: keyof FormState) => (text: string) =>
      setForm((prev) => ({ ...prev, [key]: text })),
    [],
  );

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const updated: Tenant = {
        id: tenant?.id ?? generateId(),
        name: form.businessName,
        industryPackId: tenant?.industryPackId ?? 'photography',
        ownerName: form.owner,
        email: form.email,
        phone: form.phone,
        city: form.cityState,
        address: form.address,
        gstNo: form.gstNo,
        panNo: form.panNo,
        logoUri: logoUri ?? '',
        brandColor: tenant?.brandColor ?? '#003FD7',
        defaultThemeJson: tenant?.defaultThemeJson ?? '{}',
        plan: tenant?.plan ?? 'trial',
        trialEndsAt: tenant?.trialEndsAt ?? now,
        createdAt: tenant?.createdAt ?? now,
        updatedAt: now,
      };
      await updateTenant(updated);
      Alert.alert('Saved', 'Business profile updated.');
    } catch {
      Alert.alert('Error', 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }, [form, logoUri, tenant, updateTenant]);

  const handleChangeLogo = useCallback(() => {
    setImagePickerVisible(true);
  }, []);

  const handleLogoSelected = useCallback(async (uri: string) => {
    if (!tenant) return;
    try {
      const stored = await saveImageLocally(uri, tenant.id, 'logo');
      setLogoUri(stored.localUri);
      setImagePickerVisible(false);
    } catch {
      Alert.alert('Error', 'Failed to save logo image.');
    }
  }, [tenant]);

  const handleRemoveLogo = useCallback(() => {
    Alert.alert('Remove Logo', 'Are you sure you want to remove the logo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setLogoUri(null),
      },
    ]);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader
        title="Business Profile"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <LogoCard
            logoUri={logoUri}
            businessName={form.businessName}
            onChange={handleChangeLogo}
            onRemove={handleRemoveLogo}
          />

          <View style={styles.chipRow}>
            <StatusChip
              label="Active"
              tint={colors.SUCCESS}
              icon="checkmark-circle"
            />
            <StatusChip
              label={tenant?.plan === 'trial' ? 'Trial' : 'Pro'}
              tint={colors.STATUS_SHARED}
              icon="shield-checkmark"
            />
          </View>

          <View style={styles.formCard}>
            <SectionHeader icon="business-outline" title="Business Details" />
            <Field
              label="Business Name"
              value={form.businessName}
              onChangeText={setField('businessName')}
              placeholder="Your business name"
              autoCapitalize="words"
            />
            <Field
              label="Owner / Proprietor"
              value={form.owner}
              onChangeText={setField('owner')}
              placeholder="Full legal name"
              leadingIcon="person-outline"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formCard}>
            <SectionHeader icon="call-outline" title="Contact Information" />
            <Field
              label="Phone Number"
              value={form.phone}
              onChangeText={setField('phone')}
              placeholder="+91 98765 43210"
              leadingIcon="call-outline"
              keyboardType="phone-pad"
            />
            <Field
              label="Email Address"
              value={form.email}
              onChangeText={setField('email')}
              placeholder="you@business.com"
              leadingIcon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.formCard}>
            <SectionHeader icon="location-outline" title="Address" />
            <Field
              label="Street Address"
              value={form.address}
              onChangeText={setField('address')}
              placeholder="Building, street, area"
              autoCapitalize="words"
            />
            <Field
              label="City / State"
              value={form.cityState}
              onChangeText={setField('cityState')}
              placeholder="Mumbai, Maharashtra"
              trailingIcon="location-outline"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formCard}>
            <SectionHeader icon="receipt-outline" title="Tax Details" />
            <Field
              label="GST Number"
              value={form.gstNo}
              onChangeText={setField('gstNo')}
              placeholder="22ABCDE1234F1Z5"
              autoCapitalize="characters"
            />
            <Field
              label="PAN Number"
              value={form.panNo}
              onChangeText={setField('panNo')}
              placeholder="ABCDE1234F"
              autoCapitalize="characters"
            />
          </View>
        </ScrollView>

        <View style={styles.saveBar}>
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            activeOpacity={0.85}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel="Save changes"
          >
            {saving ? (
              <Text style={styles.saveButtonText}>Saving…</Text>
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color={colors.SURFACE} />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <ImagePickerSheet
        visible={imagePickerVisible}
        onClose={() => setImagePickerVisible(false)}
        onImageSelected={handleLogoSelected}
      />
    </SafeAreaView>
  );
};

export default BusinessProfile;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.BASE,
    paddingBottom: 120,
  },

  // ── Logo Card ───────────────────────────────
  logoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.ROW_CARD,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.BASE,
    ...shadows.CARD,
  },
  logoAvatarWrap: {
    position: 'relative',
    marginRight: spacing.BASE,
  },
  logoImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.SURFACE_2,
  },
  logoPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: `${colors.PRIMARY}0D`,
    borderWidth: 2,
    borderColor: `${colors.PRIMARY}33`,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInitials: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.PRIMARY,
  },
  cameraButton: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.SURFACE,
  },
  logoInfo: {
    flex: 1,
  },
  logoTitle: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK,
  },
  logoSubtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    marginTop: 2,
  },
  logoActions: {
    flexDirection: 'row',
    gap: spacing.MD,
    marginTop: spacing.SM,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS + 2,
    borderRadius: radii.PILL,
    backgroundColor: `${colors.PRIMARY}0D`,
  },
  uploadButtonText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS + 2,
    borderRadius: radii.PILL,
    backgroundColor: `${colors.DANGER}0D`,
  },
  removeButtonText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.DANGER,
  },

  // ── Status Chips ────────────────────────────
  chipRow: {
    flexDirection: 'row',
    gap: spacing.SM,
    marginBottom: spacing.BASE,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS + 2,
    borderRadius: radii.PILL,
  },
  chipText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
  },

  // ── Section Header ──────────────────────────
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    marginBottom: spacing.BASE,
    paddingBottom: spacing.SM,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
  },
  sectionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: `${colors.PRIMARY}0D`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },

  // ── Form Card ───────────────────────────────
  formCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.ROW_CARD,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.BASE,
    ...shadows.CARD,
  },
  field: {
    marginBottom: spacing.BASE,
  },
  fieldLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
    marginBottom: spacing.SM,
    marginLeft: spacing.XS,
  },
  inputWrap: {
    justifyContent: 'center',
  },
  input: {
    height: sizes.INPUT_HEIGHT,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    fontSize: typography.BODY,
    color: colors.INK,
  },
  inputWithLeading: {
    paddingLeft: 48,
  },
  inputWithTrailing: {
    paddingRight: 48,
  },
  leadingIcon: {
    position: 'absolute',
    left: spacing.BASE,
    zIndex: 1,
  },
  trailingIcon: {
    position: 'absolute',
    right: spacing.BASE,
    zIndex: 1,
  },

  // ── Save Bar ────────────────────────────────
  saveBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.SURFACE,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.BORDER,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.BASE,
    paddingBottom: spacing.XL,
  },
  saveButton: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.BUTTON,
    backgroundColor: colors.PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    ...shadows.CARD,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
