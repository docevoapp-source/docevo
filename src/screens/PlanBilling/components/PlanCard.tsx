import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

import { colors, spacing, typography, radii, sizes, shadows } from '../../../theme/tokens';
import { FeatureRow } from './FeatureRow';

export interface PlanData {
  key: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  ctaLabel: string;
  highlighted?: boolean;
  badge?: string;
}

interface PlanCardProps {
  plan: PlanData;
  onPress: () => void;
}

export const PlanCard = ({ plan, onPress }: PlanCardProps) => (
  <View style={[styles.card, plan.highlighted && styles.cardHighlighted]}>
    {plan.badge != null && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{plan.badge}</Text>
      </View>
    )}

    <View style={styles.header}>
      <Text style={styles.planName}>{plan.name}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>{plan.price}</Text>
        <Text style={styles.period}>{plan.period}</Text>
      </View>
    </View>

    <View style={styles.features}>
      {plan.features.map((feature) => (
        <FeatureRow key={feature} label={feature} filled={plan.highlighted} />
      ))}
    </View>

    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.cta, plan.highlighted ? styles.ctaPrimary : styles.ctaOutline]}
      accessibilityRole="button"
      accessibilityLabel={plan.ctaLabel}
    >
      <Text
        style={[
          styles.ctaText,
          plan.highlighted ? styles.ctaTextPrimary : styles.ctaTextOutline,
        ]}
      >
        {plan.ctaLabel}
      </Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: sizes.CARD_PADDING,
    borderWidth: 1,
    borderColor: colors.BORDER,
    ...shadows.CARD,
  },
  cardHighlighted: {
    borderWidth: 2,
    borderColor: colors.PRIMARY,
    marginTop: spacing.MD, // room for the floating badge
  },
  badge: {
    position: 'absolute',
    top: -14,
    alignSelf: 'center',
    backgroundColor: colors.PRIMARY,
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.XS,
    borderRadius: radii.PILL,
  },
  badgeText: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  header: {
    marginBottom: spacing.LG,
  },
  planName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.XS,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.XS,
  },
  price: {
    fontSize: typography.KPI,
    fontWeight: '700',
    color: colors.INK,
    letterSpacing: -0.5,
  },
  period: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_3,
  },
  features: {
    marginBottom: spacing.SM,
  },
  cta: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.BUTTON,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaPrimary: {
    backgroundColor: colors.PRIMARY,
  },
  ctaOutline: {
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  ctaText: {
    fontSize: typography.BODY,
    fontWeight: '600',
  },
  ctaTextPrimary: {
    color: '#FFFFFF',
  },
  ctaTextOutline: {
    color: colors.INK,
  },
});
