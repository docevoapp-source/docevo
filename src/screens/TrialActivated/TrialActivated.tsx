import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../context/AuthContext';
import { colors, radii, spacing } from '../../theme/tokens';
import { DocevoLogo } from '../../components/DocevoLogo';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface Feature {
  icon: IoniconsName;
  label: string;
}

const FEATURES: Feature[] = [
  { icon: 'flash', label: 'Unlimited smart templates' },
  { icon: 'people', label: 'Real-time team collaboration' },
  { icon: 'cloud-done', label: 'Advanced cloud synchronization' },
  { icon: 'shield-checkmark', label: 'Enterprise-grade security vault' },
];

const TrialActivatedScreen = () => {
  const navigation = useNavigation();
  const { completeOnboarding } = useAuth();

  const handleGoToDashboard = () => {
    completeOnboarding();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Icon Header ── */}
        <View style={styles.iconHeader}>
          <View style={styles.logoBadge}>
            <DocevoLogo
              size={40}
              showWordmark={false}
              markColor="#FFFFFF"
              accentColor="rgba(255,255,255,0.6)"
            />
          </View>
          <Text style={styles.title}>Your 30-day Pro trial is active!</Text>
        </View>

        {/* ── Content Card ── */}
        <View style={styles.card}>
          <Text style={styles.cardIntro}>
            You've unlocked the full potential of Docevo. Start crafting
            professional documents with zero limits.
          </Text>

          <View style={styles.featureList}>
            {FEATURES.map((feature) => (
              <View key={feature.label} style={styles.featureRow}>
                <View style={styles.featureIconBox}>
                  <Ionicons name={feature.icon} size={16} color={colors.PRIMARY} />
                </View>
                <Text style={styles.featureLabel}>{feature.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.dateBadgeRow}>
            <View style={styles.dateBadge}>
              <Ionicons name="calendar-outline" size={18} color={colors.INK_3} />
              <Text style={styles.dateBadgeText}>Trial ends 12 Jul 2026</Text>
            </View>
          </View>
        </View>

        {/* ── Footer CTA ── */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.9}
            onPress={handleGoToDashboard}
            accessibilityRole="button"
            accessibilityLabel="Go to Dashboard"
          >
            <Text style={styles.primaryButtonText}>Go to Dashboard</Text>
            <Ionicons name="arrow-forward" size={20} color={colors.SURFACE} />
          </TouchableOpacity>
          <Text style={styles.footerNote}>
            No credit card charged until your trial ends.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TrialActivatedScreen;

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
    paddingTop: spacing.XL,
    paddingBottom: spacing.LG,
    maxWidth: 375,
    width: '100%',
    alignSelf: 'center',
  },

  // Icon header
  iconHeader: {
    alignItems: 'center',
    marginTop: spacing.XL,
    marginBottom: spacing.XXL,
  },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.PRIMARY_CONTAINER,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    letterSpacing: -0.64,
    color: colors.INK,
    textAlign: 'center',
    marginTop: spacing.XXL,
    paddingHorizontal: spacing.BASE,
  },

  // Card
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.SHEET,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.3)',
    flexGrow: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 1,
  },
  cardIntro: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.INK_2,
    opacity: 0.8,
    textAlign: 'center',
    marginBottom: spacing.LG,
  },
  featureList: {
    gap: spacing.BASE,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.BASE,
  },
  featureIconBox: {
    marginTop: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.PRIMARY + '1A',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  featureLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK,
  },
  dateBadgeRow: {
    marginTop: spacing.XL,
    alignItems: 'center',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    paddingHorizontal: spacing.BASE,
    paddingVertical: spacing.SM,
    backgroundColor: '#F3F4F6',
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.5)',
  },
  dateBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.INK_2,
    letterSpacing: 0.12,
  },

  // Footer
  footer: {
    paddingTop: spacing.XXL,
  },
  primaryButton: {
    width: '100%',
    height: 50,
    backgroundColor: colors.PRIMARY_CONTAINER,
    borderRadius: radii.INPUT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.SURFACE,
  },
  footerNote: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.INK_3,
    textAlign: 'center',
    marginTop: spacing.BASE,
  },
});
