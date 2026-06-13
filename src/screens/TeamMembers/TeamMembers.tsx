// ──────────────────────────────────────────────
// Docevo — Team Members Settings Screen
// ──────────────────────────────────────────────
// Pro-tier "coming soon" collaboration surface.
// Shows feature previews and CTA buttons.
// ──────────────────────────────────────────────

import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, shadows, sizes } from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface FeatureItem {
  key: string;
  icon: IoniconsName;
  title: string;
  description: string;
}

// ── Constants ─────────────────────────────────

const FEATURES: FeatureItem[] = [
  {
    key: 'permissions',
    icon: 'shield-checkmark-outline',
    title: 'Advanced Permissions',
    description:
      'Control exactly who can view, edit, or comment on your files with granular roles.',
  },
  {
    key: 'versions',
    icon: 'time-outline',
    title: 'Version Control',
    description:
      'See the complete history of edits and revert to any previous state in one click.',
  },
  {
    key: 'comments',
    icon: 'chatbubbles-outline',
    title: 'Inline Comments',
    description:
      'Threaded conversations directly inside your documents for faster feedback loops.',
  },
];

// ── Sub-components ────────────────────────────

interface FeatureCardProps {
  item: FeatureItem;
}

const FeatureCard = ({ item }: FeatureCardProps) => (
  <View style={styles.featureCard}>
    <View style={styles.featureIconBox}>
      <Ionicons name={item.icon} size={20} color={colors.PRIMARY} />
    </View>
    <Text style={styles.featureTitle}>{item.title}</Text>
    <Text style={styles.featureDescription}>{item.description}</Text>
  </View>
);

// ── Screen ────────────────────────────────────

const TeamMembers = () => {
  const navigation = useNavigation();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleNotify = useCallback(() => {
    Alert.alert('Notify me', 'You will be notified when Team Collaboration is ready.');
  }, []);

  const handleLearnPro = useCallback(() => {
    Alert.alert('Pro plan', 'Learn more about Docevo Pro.');
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader title="Team Members" onBack={handleBack} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Pro feature banner */}
        <View style={styles.proBanner}>
          {/* PRO badge */}
          <View style={styles.proBadge}>
            <Ionicons name="sparkles" size={14} color={colors.PRIMARY} />
            <Text style={styles.proBadgeText}>PRO FEATURE</Text>
          </View>

          {/* Headline */}
          <Text style={styles.proTitle}>Team Collaboration is coming soon</Text>

          {/* Body */}
          <Text style={styles.proSubtitle}>
            Work together on documents, manage permissions, and track changes in real-time. We are
            building this for our Pro users to ensure seamless organizational mastery.
          </Text>

          {/* CTA buttons */}
          <View style={styles.ctaRow}>
            <TouchableOpacity
              style={[styles.ctaButton, styles.ctaPrimary]}
              activeOpacity={0.8}
              onPress={handleNotify}
              accessibilityRole="button"
              accessibilityLabel="Notify me when ready"
            >
              <Ionicons name="notifications" size={18} color="#FFFFFF" />
              <Text style={styles.ctaPrimaryText}>Notify me when ready</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.ctaButton, styles.ctaSecondary]}
              activeOpacity={0.7}
              onPress={handleLearnPro}
              accessibilityRole="button"
              accessibilityLabel="Learn about Pro"
            >
              <Text style={styles.ctaSecondaryText}>Learn about Pro</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Feature preview cards */}
        <View style={styles.featureList}>
          {FEATURES.map((item) => (
            <FeatureCard key={item.key} item={item} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TeamMembers;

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

  // ── Pro Banner ──────────────────────────────
  proBanner: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    padding: sizes.CARD_PADDING,
    marginTop: spacing.BASE,
    marginBottom: spacing.LG,
    ...shadows.CARD,
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.PRIMARY_SOFT,
    paddingHorizontal: spacing.MD,
    paddingVertical: 4,
    borderRadius: radii.PILL,
    marginBottom: spacing.MD,
  },
  proBadgeText: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.PRIMARY,
    letterSpacing: 0.6,
    marginLeft: spacing.XS,
  },
  proTitle: {
    fontSize: typography.KPI,
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: -0.4,
    marginBottom: spacing.SM,
  },
  proSubtitle: {
    fontSize: typography.BODY,
    color: colors.INK_3,
    lineHeight: 22,
    marginBottom: spacing.LG,
  },

  // ── CTA Buttons ─────────────────────────────
  ctaRow: {
    flexDirection: 'row',
    gap: spacing.MD,
  },
  ctaButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.INPUT,
    paddingHorizontal: spacing.XL,
    gap: spacing.XS,
  },
  ctaPrimary: {
    backgroundColor: colors.PRIMARY_CONTAINER,
  },
  ctaPrimaryText: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  ctaSecondary: {
    backgroundColor: colors.SURFACE,
    borderWidth: 1,
    borderColor: '#C4C5D8',
  },
  ctaSecondaryText: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK_2,
  },

  // ── Feature List ────────────────────────────
  featureList: {
    gap: spacing.MD,
    marginTop: spacing.XL,
  },
  featureCard: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: '#C4C5D8',
    padding: sizes.CARD_PADDING,
    ...shadows.CARD,
  },
  featureIconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.INPUT,
    backgroundColor: '#E7E8EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.MD,
  },
  featureTitle: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.XS,
  },
  featureDescription: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    lineHeight: 20,
  },
});
