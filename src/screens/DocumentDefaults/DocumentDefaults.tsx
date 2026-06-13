// ──────────────────────────────────────────────
// DocCraft — ST Document Defaults Screen
// ──────────────────────────────────────────────
// Global preferences for business transactions:
// numbering, tax, currency/date format, and the
// standard T&C + bank details applied to all docs.
// ──────────────────────────────────────────────

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';
import { useNumberSequences } from '../../hooks/useNumberSequences';
import { useTermSets } from '../../hooks/useTermSets';
import { useTenantContext } from '../../context/TenantContext';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface NumberingRow {
  key: string;
  label: string;
  prefix: string;
}

interface SegmentedOption {
  key: string;
  label: string;
}

// ── Static Options ───────────────────────────

const DEFAULT_NUMBERING_ROWS: readonly NumberingRow[] = [
  { key: 'quotation', label: 'Quotation', prefix: 'QT-' },
  { key: 'invoice', label: 'Invoice', prefix: 'INV-' },
  { key: 'receipt', label: 'Receipt', prefix: 'RCP-' },
];

const GST_RATES: readonly SegmentedOption[] = [
  { key: '18', label: '18%' },
  { key: '12', label: '12%' },
  { key: '5', label: '5%' },
  { key: 'none', label: 'None' },
];

const CURRENCIES: readonly SegmentedOption[] = [
  { key: 'usd', label: 'USD ($)' },
  { key: 'inr', label: 'INR (₹)' },
  { key: 'eur', label: 'EUR (€)' },
  { key: 'gbp', label: 'GBP (£)' },
];

const DATE_FORMATS: readonly SegmentedOption[] = [
  { key: 'mdy', label: 'MM/DD/YYYY' },
  { key: 'dmy', label: 'DD/MM/YYYY' },
  { key: 'iso', label: 'YYYY-MM-DD' },
];

// ── Sub-components ────────────────────────────

interface SectionHeaderProps {
  icon: IoniconsName;
  title: string;
}

const SectionHeader = ({ icon, title }: SectionHeaderProps) => (
  <View style={styles.sectionHeader}>
    <Ionicons name={icon} size={20} color={colors.PRIMARY} />
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

interface SegmentedControlProps {
  options: readonly SegmentedOption[];
  value: string;
  onChange: (key: string) => void;
}

const SegmentedControl = ({ options, value, onChange }: SegmentedControlProps) => (
  <View style={styles.segmentRow}>
    {options.map((opt) => {
      const selected = opt.key === value;
      return (
        <TouchableOpacity
          key={opt.key}
          style={[styles.segment, selected && styles.segmentSelected]}
          activeOpacity={0.7}
          onPress={() => onChange(opt.key)}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          accessibilityLabel={opt.label}
        >
          <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

interface SelectRowProps {
  options: readonly SegmentedOption[];
  value: string;
  onChange: (key: string) => void;
}

const SelectRow = ({ options, value, onChange }: SelectRowProps) => {
  const selected = options.find((o) => o.key === value) ?? options[0];
  const handlePress = useCallback(() => {
    const idx = options.findIndex((o) => o.key === value);
    const next = options[(idx + 1) % options.length];
    onChange(next.key);
  }, [options, value, onChange]);
  return (
    <TouchableOpacity
      style={styles.selectRow}
      onPress={handlePress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={selected.label}
    >
      <Text style={styles.selectText}>{selected.label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.INK_3} />
    </TouchableOpacity>
  );
};

// ── Screen ────────────────────────────────────

const DocumentDefaults = () => {
  const navigation = useNavigation();
  const { tenant, updateTenant } = useTenantContext();
  const { sequences, save: saveSequence, createSequence } = useNumberSequences();
  const { termSets, save: saveTermSet } = useTermSets();

  const numberingRows = useMemo((): NumberingRow[] =>
    DEFAULT_NUMBERING_ROWS.map((row) => {
      const seq = sequences.find((s) => s.docType === row.key);
      return {
        ...row,
        prefix: seq?.prefix ?? row.prefix,
      };
    }),
    [sequences],
  );

  const [nextNumbers, setNextNumbers] = useState<Record<string, string>>({});
  const [prefixes, setPrefixes] = useState<Record<string, string>>({});

  useEffect(() => {
    const nums: Record<string, string> = {};
    const prefs: Record<string, string> = {};
    for (const seq of sequences) {
      nums[seq.docType] = String(seq.nextNumber);
      prefs[seq.docType] = seq.prefix;
    }
    setNextNumbers(nums);
    setPrefixes(prefs);
  }, [sequences]);

  const defaultTermSet = termSets[0];

  const [gstRate, setGstRate] = useState<string>('18');
  const [showGstin, setShowGstin] = useState<boolean>(true);
  const [currency, setCurrency] = useState<string>('inr');
  const [dateFormat, setDateFormat] = useState<string>('dmy');
  const [terms, setTerms] = useState<string>('');
  const [bank, setBank] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (defaultTermSet) {
      setTerms(defaultTermSet.terms.join('\n'));
    }
  }, [defaultTermSet]);

  const handleNumberChange = useCallback((key: string, text: string) => {
    setNextNumbers((prev) => ({ ...prev, [key]: text }));
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      for (const row of DEFAULT_NUMBERING_ROWS) {
        const seq = sequences.find((s) => s.docType === row.key);
        const nextNum = parseInt(nextNumbers[row.key] ?? '1', 10) || 1;
        if (seq) {
          await saveSequence({ ...seq, nextNumber: nextNum });
        } else {
          await createSequence(row.key, row.prefix);
        }
      }

      const termsArray = terms.split('\n').filter((l) => l.trim().length > 0);
      if (defaultTermSet) {
        await saveTermSet({
          ...defaultTermSet,
          terms: termsArray,
          updatedAt: new Date().toISOString(),
        });
      }

      Alert.alert('Saved', 'Document defaults have been updated.');
    } catch {
      Alert.alert('Error', 'Failed to save defaults.');
    } finally {
      setSaving(false);
    }
  }, [sequences, nextNumbers, terms, defaultTermSet, saveSequence, createSequence, saveTermSet]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader title="Document Defaults" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
        <Text style={styles.heroTitle}>Document Defaults</Text>
        <Text style={styles.heroSubtitle}>
          Global preferences for your business transactions.
        </Text>

        {/* NUMBERING */}
        <SectionHeader icon="keypad-outline" title="Numbering" />
        <View style={styles.card}>
          {numberingRows.map((row, index) => (
            <React.Fragment key={row.key}>
              {index > 0 && <View style={styles.divider} />}
              <View style={styles.numberRow}>
                <View style={styles.numberInfo}>
                  <Text style={styles.numberLabel}>{row.label}</Text>
                  <Text style={styles.numberPrefix}>Prefix: {row.prefix}</Text>
                </View>
                <TextInput
                  style={styles.numberInput}
                  value={nextNumbers[row.key] ?? ''}
                  onChangeText={(text) => handleNumberChange(row.key, text)}
                  placeholder="Next #"
                  placeholderTextColor={colors.INK_3}
                  textAlign="right"
                  keyboardType="numeric"
                  accessibilityLabel={`${row.label} next number`}
                />
              </View>
            </React.Fragment>
          ))}
        </View>

        {/* TAX */}
        <SectionHeader icon="pricetag-outline" title="Tax" />
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Default GST Rate</Text>
          <SegmentedControl options={GST_RATES} value={gstRate} onChange={setGstRate} />

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.fieldLabel}>Show GSTIN on Documents</Text>
              <Text style={styles.helperText}>
                Automatically include tax ID in headers
              </Text>
            </View>
            <Switch
              value={showGstin}
              onValueChange={setShowGstin}
              trackColor={{ false: colors.SURFACE_2, true: colors.PRIMARY }}
              thumbColor={colors.SURFACE}
              ios_backgroundColor={colors.SURFACE_2}
            />
          </View>
        </View>

        {/* FORMAT */}
        <SectionHeader icon="options-outline" title="Format" />
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Currency Display</Text>
          <SelectRow options={CURRENCIES} value={currency} onChange={setCurrency} />

          <Text style={[styles.fieldLabel, styles.fieldLabelSpaced]}>Date Format</Text>
          <SelectRow options={DATE_FORMATS} value={dateFormat} onChange={setDateFormat} />
        </View>

        {/* T&C & BANK */}
        <SectionHeader icon="business-outline" title="T&C & Bank Details" />
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Standard Terms &amp; Conditions</Text>
          <TextInput
            style={[styles.textArea, styles.textAreaTall]}
            value={terms}
            onChangeText={setTerms}
            placeholder="Enter terms that apply to all documents..."
            placeholderTextColor={colors.INK_3}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Standard terms and conditions"
          />

          <Text style={[styles.fieldLabel, styles.fieldLabelSpaced]}>
            Bank Information
          </Text>
          <TextInput
            style={styles.textArea}
            value={bank}
            onChangeText={setBank}
            placeholder="Bank Name, A/C No, IFSC Code..."
            placeholderTextColor={colors.INK_3}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Bank information"
          />
        </View>

        {/* Save */}
        <TouchableOpacity
          style={[styles.saveButton, saving && { opacity: 0.7 }]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Save Changes"
        >
          <Text style={styles.saveButtonText}>{saving ? 'Saving…' : 'Save Changes'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DocumentDefaults;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.LG,
    paddingBottom: spacing.XXL,
  },

  // ── Hero ────────────────────────────────────
  heroTitle: {
    fontSize: typography.KPI, // display-lg 32px from HTML
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: -0.5,
    marginTop: spacing.SM,
  },
  heroSubtitle: {
    fontSize: typography.BODY,
    color: colors.INK_3,
    marginTop: spacing.XS,
    marginBottom: spacing.LG,
  },

  // ── Section Header ──────────────────────────
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.MD,
    marginTop: spacing.SM,
    paddingHorizontal: spacing.XS,
  },
  sectionTitle: {
    fontSize: typography.TITLE - 2, // headline-sm 20px
    fontWeight: '600',
    color: colors.INK,
    marginLeft: spacing.SM,
  },

  // ── Card ────────────────────────────────────
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.LG,
    ...shadows.CARD,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.BORDER,
    marginVertical: spacing.BASE,
  },

  // ── Numbering rows ──────────────────────────
  numberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  numberInfo: {
    flex: 1,
    marginRight: spacing.MD,
  },
  numberLabel: {
    fontSize: typography.CAPTION - 1, // label-md 12px
    fontWeight: '600',
    color: colors.INK,
  },
  numberPrefix: {
    fontSize: typography.BODY - 1,
    color: colors.INK_3,
    marginTop: 2,
  },
  numberInput: {
    width: 128,
    height: sizes.INPUT_HEIGHT,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    paddingHorizontal: spacing.BASE,
    fontSize: typography.BODY,
    fontWeight: '500',
    color: colors.INK,
  },

  // ── Field label / helper ────────────────────
  fieldLabel: {
    fontSize: typography.CAPTION - 1, // label-md 12px
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.SM,
  },
  fieldLabelSpaced: {
    marginTop: spacing.BASE,
  },
  helperText: {
    fontSize: typography.BODY - 1,
    color: colors.INK_3,
    marginTop: 2,
  },

  // ── Segmented control ───────────────────────
  segmentRow: {
    flexDirection: 'row',
    gap: spacing.SM,
  },
  segment: {
    flex: 1,
    height: 48,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentSelected: {
    borderColor: colors.PRIMARY,
    backgroundColor: colors.PRIMARY_SOFT, // primary-fixed #DDE1FF
  },
  segmentText: {
    fontSize: typography.BODY - 1,
    fontWeight: '500',
    color: colors.INK_2,
  },
  segmentTextSelected: {
    color: colors.PRIMARY,
    fontWeight: '600',
  },

  // ── Toggle row ──────────────────────────────
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.LG,
  },
  toggleInfo: {
    flex: 1,
    marginRight: spacing.MD,
  },

  // ── Select row (replaces picker group) ──────
  selectRow: {
    height: sizes.INPUT_HEIGHT,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: '#C4C5D8',
    backgroundColor: colors.SURFACE,
    paddingHorizontal: spacing.BASE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 16,
    color: colors.INK,
  },

  // ── Text areas ──────────────────────────────
  textArea: {
    minHeight: 96,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
    padding: spacing.MD,
    fontSize: typography.BODY,
    color: colors.INK,
    lineHeight: 22,
  },
  textAreaTall: {
    minHeight: 128,
  },

  // ── Save button ─────────────────────────────
  saveButton: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.BUTTON,
    backgroundColor: colors.PRIMARY_CONTAINER, // #2F5AF3 per HTML btn-primary
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.XS,
    ...shadows.CARD,
  },
  saveButtonText: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
