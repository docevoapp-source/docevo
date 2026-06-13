// ──────────────────────────────────────────────
// Docevo — Plan & Billing Screen (P-01)
// ──────────────────────────────────────────────
// Current-plan summary with usage ring, next-billing
// card, plan comparison cards, and global upgrade CTA.
// Translated from designs/stitch/plans-billing.html.
// ──────────────────────────────────────────────

import React, { useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import { Button } from '../../components/ui';
import { DetailHeader } from './components/DetailHeader';
import { UsageRing } from './components/UsageRing';
import { PlanCard, PlanData } from './components/PlanCard';

// ── Mock Data ─────────────────────────────────

const CURRENT_PLAN = {
  name: 'Pro Trial',
  description: 'Experience all premium features for business owners.',
  daysLeft: 18,
  usagePercent: 0.75,
  nextBillingDate: 'Oct 24, 2024',
};

const PLANS: PlanData[] = [
  {
    key: 'starter',
    name: 'Starter',
    price: '$0',
    period: '/month',
    features: ['Up to 5 documents', 'Basic templates', 'Standard support'],
    ctaLabel: 'Current Plan',
  },
  {
    key: 'pro',
    name: 'PRO',
    price: '$29',
    period: '/month',
    features: [
      'Unlimited documents',
      'Custom branding',
      'Advanced analytics',
      'Priority support',
    ],
    ctaLabel: 'Upgrade Now',
    highlighted: true,
    badge: 'Recommended',
  },
  {
    key: 'business',
    name: 'Business',
    price: '$99',
    period: '/month',
    features: [
      'Everything in Pro',
      'Team collaboration',
      'API Access',
      'Dedicated Manager',
    ],
    ctaLabel: 'Contact Sales',
  },
];

// ── Screen ────────────────────────────────────

export const PlanBilling = () => {
  const navigation = useNavigation();

  const handlePlanPress = useCallback((planName: string) => {
    Alert.alert('Plan', `Selected: ${planName}`);
  }, []);

  const handleUpgrade = useCallback(() => {
    Alert.alert('Upgrade', 'Upgrade to Pro');
  }, []);

  const handleViewInvoices = useCallback(() => {
    Alert.alert('Invoices', 'View invoices');
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader title="Plans & Billing" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <Text style={styles.heading}>Plans &amp; Billing</Text>
        <Text style={styles.subheading}>
          Manage your subscription and billing details effortlessly.
        </Text>

        {/* Current plan card */}
        <View style={styles.currentCard}>
          <View style={styles.currentInfo}>
            <View style={styles.currentChip}>
              <Text style={styles.currentChipText}>Current Plan</Text>
            </View>
            <Text style={styles.currentName}>{CURRENT_PLAN.name}</Text>
            <Text style={styles.currentDesc}>{CURRENT_PLAN.description}</Text>
            <View style={styles.daysRow}>
              <Ionicons name="calendar" size={16} color={colors.STATUS_FINAL} />
              <Text style={styles.daysText}>{CURRENT_PLAN.daysLeft} days left</Text>
            </View>
          </View>

          <UsageRing percent={CURRENT_PLAN.usagePercent} size={88} strokeWidth={7} />
        </View>

        {/* Next billing card */}
        {/* primary-container tint from HTML */}
        <View style={styles.billingCard}>
          <View>
            <Text style={styles.billingLabel}>Next Billing Date</Text>
            <Text style={styles.billingDate}>{CURRENT_PLAN.nextBillingDate}</Text>
          </View>
          <TouchableOpacity
            style={styles.invoiceButton}
            onPress={handleViewInvoices}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="View invoices"
          >
            <Text style={styles.invoiceButtonText}>View Invoices</Text>
          </TouchableOpacity>
        </View>

        {/* Compare plans */}
        <Text style={styles.sectionTitle}>Compare Plans</Text>
        <View style={styles.plans}>
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.key}
              plan={plan}
              onPress={() => handlePlanPress(plan.name)}
            />
          ))}
        </View>

        {/* Global CTA */}
        <View style={styles.ctaBlock}>
          <Button title="Upgrade to Pro" onPress={handleUpgrade} icon="arrow-forward" />
          <Text style={styles.ctaNote}>
            Secure payment processed via Stripe. Cancel anytime.
          </Text>
        </View>

        {/* Brand visual */}
        <View style={styles.brandCard}>
          <Text style={styles.brandTitle}>Transform your business workflow</Text>
          <Text style={styles.brandBody}>
            Join over 10,000 business owners streamlining their document management with
            Docevo PRO.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PlanBilling;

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
    paddingBottom: spacing.XXL,
  },

  // ── Intro ───────────────────────────────────
  heading: {
    fontSize: typography.KPI,
    fontWeight: '700',
    color: colors.INK,
    letterSpacing: -0.5,
    marginTop: spacing.SM,
    marginBottom: spacing.XS,
  },
  subheading: {
    fontSize: 16,
    color: colors.INK_3,
    marginBottom: spacing.LG,
  },

  // ── Current plan card ───────────────────────
  currentCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: sizes.CARD_PADDING,
    borderWidth: 1,
    borderColor: colors.BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.LG,
    marginBottom: spacing.BASE,
    ...shadows.CARD,
  },
  currentInfo: {
    flex: 1,
  },
  currentChip: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8EDFE', // primary/10 tint from HTML
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS,
    borderRadius: radii.PILL,
    marginBottom: spacing.MD,
  },
  currentChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.PRIMARY,
    letterSpacing: 0.2,
  },
  currentName: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.XS,
  },
  currentDesc: {
    fontSize: 14,
    color: colors.INK_3,
    marginBottom: spacing.BASE,
  },
  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  daysText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.STATUS_FINAL,
  },

  // ── Next billing card ───────────────────────
  billingCard: {
    backgroundColor: colors.PRIMARY_CONTAINER, // primary-container from HTML
    borderRadius: radii.CARD,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.XL,
    ...shadows.CARD,
  },
  billingLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E8EAFF', // on-primary-container, slightly muted
    marginBottom: spacing.SM,
  },
  billingDate: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: spacing.BASE,
  },
  invoiceButton: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.BUTTON,
    backgroundColor: 'rgba(255,255,255,0.2)', // white/20 from HTML
    alignItems: 'center',
    justifyContent: 'center',
  },
  invoiceButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // ── Compare plans ───────────────────────────
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.BASE,
  },
  plans: {
    gap: spacing.LG,
    marginBottom: spacing.XL,
  },

  // ── Global CTA ──────────────────────────────
  ctaBlock: {
    alignItems: 'center',
    marginBottom: spacing.XL,
  },
  ctaNote: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
    marginTop: spacing.MD,
  },

  // ── Brand visual ────────────────────────────
  brandCard: {
    backgroundColor: colors.SURFACE_2,
    borderRadius: radii.SHEET,
    padding: spacing.LG,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.CARD,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.PRIMARY,
    textAlign: 'center',
    marginBottom: spacing.SM,
  },
  brandBody: {
    fontSize: 14,
    color: colors.INK_2,
    textAlign: 'center',
    maxWidth: 320,
  },
});
