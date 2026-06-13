// ──────────────────────────────────────────────
// Docevo — S-01 Welcome / Intro Screen
// ──────────────────────────────────────────────
// Matches designs/stitch/welcome-final.html:
// brand logo, two floating document preview cards,
// display headline + sub-copy, pagination dots and
// the primary "Get Started" CTA + "Sign In" link.
// ──────────────────────────────────────────────

import React, { useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { colors, radii, spacing, typography } from '../../theme/tokens';
import { DocevoLogo } from '../../components/DocevoLogo';

// ── Floating Proposal Card ────────────────────

const ProposalCard = () => (
  <View style={[styles.glassCard, styles.proposalCard]}>
    <View style={styles.cardHeaderRow}>
      <View style={styles.dotRow}>
        <View style={[styles.dot, { backgroundColor: colors.DANGER + '33' }]} />
        <View style={[styles.dot, { backgroundColor: colors.STATUS_SHARED + '33' }]} />
      </View>
      <View style={[styles.chip, { backgroundColor: colors.STATUS_SHARED + '26' }]}>
        <Text style={[styles.chipText, { color: colors.STATUS_SHARED }]}>Shared</Text>
      </View>
    </View>
    <View style={styles.skeletonGroup}>
      <View style={[styles.skelLine, { width: '75%', height: 12, backgroundColor: '#E1E2E4' }]} />
      <View style={[styles.skelLine, { width: '100%', backgroundColor: '#E7E8EA' }]} />
      <View style={[styles.skelLine, { width: '83%', backgroundColor: '#E7E8EA' }]} />
    </View>
    <View style={styles.cardFooterRow}>
      <View style={styles.avatar} />
      <Text style={styles.footerLabel}>Client Proposal</Text>
    </View>
  </View>
);

// ── Floating Invoice Card ─────────────────────

const InvoiceCard = () => (
  <View style={[styles.glassCard, styles.invoiceCard]}>
    <View style={styles.cardHeaderRow}>
      <Ionicons name="card-outline" size={22} color={colors.INK_3} />
      <View style={[styles.chip, { backgroundColor: colors.SUCCESS + '26' }]}>
        <Text style={[styles.chipText, { color: colors.SUCCESS }]}>Final</Text>
      </View>
    </View>
    <View style={styles.invoiceBody}>
      <View style={[styles.skelLine, { width: '50%', height: 12, backgroundColor: '#E1E2E4' }]} />
      <View style={styles.invoiceField}>
        <View style={[styles.skelLine, { width: 48, backgroundColor: '#E1E2E4' }]} />
        <View style={[styles.skelLine, { width: 32, backgroundColor: colors.PRIMARY + '33' }]} />
      </View>
    </View>
    <View style={styles.invoiceTotalRow}>
      <View>
        <Text style={styles.totalLabel}>TOTAL AMOUNT</Text>
        <Text style={styles.totalValue}>$2,450.00</Text>
      </View>
      <View style={styles.doneCircle}>
        <Ionicons name="checkmark" size={18} color={colors.SURFACE} />
      </View>
    </View>
  </View>
);

// ── Welcome Screen ────────────────────────────

const WelcomeScreen = () => {
  const navigation = useNavigation();

  const handleGetStarted = useCallback(() => {
    (navigation.navigate as (screen: string) => void)('IndustrySelect');
  }, [navigation]);

  const handleSignIn = useCallback(() => {
    (navigation.navigate as (screen: string) => void)('Login');
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* ── Brand ──────────────────────────── */}
        <View style={styles.brandRow}>
          <DocevoLogo size={28} />
        </View>

        {/* ── Floating Preview Cards ─────────── */}
        <View style={styles.previewArea}>
          <ProposalCard />
          <InvoiceCard />
        </View>

        {/* ── Copy + CTA ─────────────────────── */}
        <View style={styles.bottomSection}>
          <View style={styles.copyBlock}>
            <Text style={styles.headline}>
              Craft Professional Documents in Minutes
            </Text>
            <Text style={styles.subcopy}>
              Simple templates for photographers, designers, and creators.
            </Text>
          </View>

          <View style={styles.dotsRow}>
            <View style={styles.dotActive} />
            <View style={styles.dotInactive} />
            <View style={styles.dotInactive} />
          </View>

          <View style={styles.ctaGroup}>
            <TouchableOpacity
              style={styles.primaryButton}
              activeOpacity={0.85}
              onPress={handleGetStarted}
              accessibilityRole="button"
              accessibilityLabel="Get Started"
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={20} color={colors.SURFACE} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signInButton}
              activeOpacity={0.7}
              onPress={handleSignIn}
              accessibilityRole="button"
              accessibilityLabel="Sign In"
            >
              <Text style={styles.signInText}>
                Already have an account?{' '}
                <Text style={styles.signInLink}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingVertical: spacing.XXL,
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 512,
    width: '100%',
    alignSelf: 'center',
  },

  // Brand
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },

  // Preview area
  previewArea: {
    width: '100%',
    height: 256,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: radii.CARD,
    padding: spacing.BASE,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 6,
  },
  proposalCard: {
    position: 'absolute',
    left: 0,
    top: 16,
    width: 192,
  },
  invoiceCard: {
    position: 'absolute',
    right: 0,
    bottom: 16,
    width: 208,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.BASE,
  },
  dotRow: {
    flexDirection: 'row',
    gap: spacing.XS,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.PILL,
  },
  chip: {
    paddingHorizontal: spacing.SM,
    paddingVertical: 2,
    borderRadius: radii.PILL,
  },
  chipText: {
    fontSize: 10,
    fontWeight: '500',
  },
  skeletonGroup: {
    gap: spacing.SM,
  },
  skelLine: {
    height: 8,
    borderRadius: 4,
  },
  cardFooterRow: {
    marginTop: spacing.BASE,
    paddingTop: spacing.BASE,
    borderTopWidth: 1,
    borderTopColor: '#C4C5D8',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.SURFACE_2,
  },
  footerLabel: {
    fontSize: typography.MICRO,
    fontWeight: '500',
    color: colors.INK_2,
  },
  invoiceBody: {
    gap: spacing.SM,
    marginBottom: spacing.LG,
  },
  invoiceField: {
    height: 32,
    width: '100%',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: 'rgba(196,197,216,0.3)',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.MD,
  },
  invoiceTotalRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.INK_3,
    letterSpacing: 0.5,
    marginBottom: spacing.XS,
  },
  totalValue: {
    fontSize: typography.TITLE - 2,
    fontWeight: '600',
    color: colors.INK,
  },
  doneCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Bottom section
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.LG,
  },
  copyBlock: {
    gap: spacing.SM,
    alignItems: 'center',
  },
  headline: {
    fontSize: typography.KPI,
    lineHeight: 40,
    fontWeight: '600',
    letterSpacing: -0.64,
    color: colors.INK,
    textAlign: 'center',
  },
  subcopy: {
    fontSize: typography.BODY_STRONG - 1,
    lineHeight: 24,
    color: colors.INK_2,
    textAlign: 'center',
    maxWidth: 320,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: spacing.SM,
    alignItems: 'center',
  },
  dotActive: {
    width: 24,
    height: 6,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
  },
  dotInactive: {
    width: 6,
    height: 6,
    borderRadius: radii.PILL,
    backgroundColor: '#C4C5D8',
  },
  ctaGroup: {
    width: '100%',
    gap: spacing.BASE,
    paddingTop: spacing.BASE,
  },
  primaryButton: {
    width: '100%',
    height: 50,
    backgroundColor: colors.PRIMARY,
    borderRadius: radii.BUTTON,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    shadowColor: colors.PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.SURFACE,
  },
  signInButton: {
    width: '100%',
    paddingVertical: spacing.SM,
    alignItems: 'center',
  },
  signInText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: '#5D5E64',
  },
  signInLink: {
    color: colors.PRIMARY,
    fontWeight: '700',
  },
});
