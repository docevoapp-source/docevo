// ──────────────────────────────────────────────
// Docevo — Help & About Screen
// ──────────────────────────────────────────────
// Hero brand block, individual support/feedback/legal
// link rows, bento image banner and version footer.
// Translated from designs/stitch/help-about.html.
// ──────────────────────────────────────────────

import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface LinkRowData {
  key: string;
  icon: IoniconsName;
  iconBg: string;
  iconColor: string;
  title: string;
  onPress: () => void;
}

interface LinkSection {
  key: string;
  label: string;
  rows: LinkRowData[];
}

interface BannerData {
  key: string;
  caption: string;
  uri: string;
}

// ── Mock Data ─────────────────────────────────

const APP_VERSION = '1.0.0';
const SUPPORT_EMAIL = 'support@docevo.app';
const WHATSAPP_NUMBER = '+15555550123';
const APP_STORE_URL = 'https://apps.apple.com/app/docevo';
const TERMS_URL = 'https://docevo.app/terms';
const PRIVACY_URL = 'https://docevo.app/privacy';

// Status tint colors lifted from the HTML (Material palette,
// not in tokens): WhatsApp success-tinted tile background.
const WHATSAPP_TILE_BG = '#E8F5E9'; // bg-[#E8F5E9] from HTML

const BANNERS: BannerData[] = [
  {
    key: 'tools',
    caption: 'Professional Tools',
    uri: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=800&q=60',
  },
  {
    key: 'craft',
    caption: 'Crafted with Care',
    uri: 'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=800&q=60',
  },
];

// ── Sub-components ────────────────────────────

interface BrandHeroProps {
  title: string;
  subtitle: string;
}

const BrandHero = ({ title, subtitle }: BrandHeroProps) => (
  <View style={styles.hero}>
    <View style={styles.logoTile}>
      <Ionicons name="documents" size={36} color={colors.SURFACE} />
    </View>
    <Text style={styles.heroTitle}>{title}</Text>
    <Text style={styles.heroSubtitle}>{subtitle}</Text>
  </View>
);

interface LinkRowProps {
  row: LinkRowData;
}

const LinkRow = ({ row }: LinkRowProps) => (
  <TouchableOpacity
    style={styles.linkCard}
    activeOpacity={0.7}
    onPress={row.onPress}
    accessibilityLabel={row.title}
    accessibilityRole="button"
  >
    <View style={styles.linkLeft}>
      <View style={[styles.linkIconTile, { backgroundColor: row.iconBg }]}>
        <Ionicons name={row.icon} size={20} color={row.iconColor} />
      </View>
      <Text style={styles.linkTitle} numberOfLines={1}>
        {row.title}
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={colors.INK_3} />
  </TouchableOpacity>
);

interface LinkSectionViewProps {
  section: LinkSection;
  isFirst: boolean;
}

const LinkSectionView = ({ section, isFirst }: LinkSectionViewProps) => (
  <View style={[styles.section, !isFirst && styles.sectionSpacing]}>
    <Text style={styles.sectionLabel}>{section.label}</Text>
    {section.rows.map((row) => (
      <LinkRow key={row.key} row={row} />
    ))}
  </View>
);

interface BannerCardProps {
  banner: BannerData;
}

const BannerCard = ({ banner }: BannerCardProps) => (
  <ImageBackground
    source={{ uri: banner.uri }}
    style={styles.banner}
    imageStyle={styles.bannerImage}
  >
    <View style={styles.bannerOverlay}>
      <Text style={styles.bannerCaption}>{banner.caption}</Text>
    </View>
  </ImageBackground>
);

// ── Screen ────────────────────────────────────

const HelpAbout = () => {
  const navigation = useNavigation();

  const openUrl = useCallback((url: string) => {
    void Linking.openURL(url).catch(() => {
      /* swallow — link not available on this device */
    });
  }, []);

  const sections: LinkSection[] = [
    {
      key: 'support',
      label: 'SUPPORT',
      rows: [
        {
          key: 'contact',
          icon: 'mail',
          iconBg: colors.PRIMARY_SOFT,
          iconColor: colors.PRIMARY,
          title: 'Contact support',
          onPress: () => openUrl(`mailto:${SUPPORT_EMAIL}`),
        },
        {
          key: 'whatsapp',
          icon: 'chatbubble-outline',
          iconBg: WHATSAPP_TILE_BG,
          iconColor: colors.SUCCESS,
          title: 'WhatsApp us',
          onPress: () => openUrl(`https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}`),
        },
      ],
    },
    {
      key: 'feedback',
      label: 'FEEDBACK',
      rows: [
        {
          key: 'rate',
          icon: 'star',
          iconBg: colors.SURFACE_2,
          iconColor: colors.PRIMARY,
          title: 'Rate the app',
          onPress: () => openUrl(APP_STORE_URL),
        },
      ],
    },
    {
      key: 'legal',
      label: 'LEGAL',
      rows: [
        {
          key: 'terms',
          icon: 'reader-outline',
          iconBg: colors.SURFACE_2,
          iconColor: colors.INK_2,
          title: 'Terms',
          onPress: () => openUrl(TERMS_URL),
        },
        {
          key: 'privacy',
          icon: 'lock-closed-outline',
          iconBg: colors.SURFACE_2,
          iconColor: colors.INK_2,
          title: 'Privacy',
          onPress: () => openUrl(PRIVACY_URL),
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader title="Docevo" onBack={() => navigation.goBack()} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <BrandHero
          title="Help & About"
          subtitle="How can we help you craft better today?"
        />

        {sections.map((section, index) => (
          <LinkSectionView key={section.key} section={section} isFirst={index === 0} />
        ))}

        {/* Bento image banner */}
        <View style={styles.bannerRow}>
          {BANNERS.map((banner) => (
            <BannerCard key={banner.key} banner={banner} />
          ))}
        </View>

        {/* Version footer */}
        <View style={styles.footer}>
          <Text style={styles.versionText}>Version {APP_VERSION}</Text>
          <Text style={styles.copyright}>© 2024 Docevo Inc.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HelpAbout;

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

  // ── Hero ────────────────────────────────────
  hero: {
    alignItems: 'center',
    marginTop: spacing.XL,
    marginBottom: spacing.XXL, // 48px (mb-12)
  },
  logoTile: {
    width: 80,
    height: 80,
    borderRadius: radii.SHEET, // 20 = rounded-2xl
    backgroundColor: colors.PRIMARY_CONTAINER,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.BASE,
    ...shadows.CARD,
  },
  heroTitle: {
    fontSize: 24, // headline-md from HTML (not LARGE_TITLE=28)
    fontWeight: '600',
    letterSpacing: -0.24, // -0.01em at 24px
    color: colors.INK,
    marginBottom: spacing.SM,
  },
  heroSubtitle: {
    fontSize: 14, // body-md from HTML (not BODY=15)
    color: colors.INK_3,
    textAlign: 'center',
  },

  // ── Section ─────────────────────────────────
  section: {
    // no top padding on first section
  },
  sectionSpacing: {
    paddingTop: spacing.BASE, // pt-4 = 16px between sections
  },
  sectionLabel: {
    fontSize: 12, // label-md from HTML (not MICRO=11)
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 1,
    marginLeft: spacing.XS, // px-2 ≈ small left margin
    marginBottom: spacing.SM,
    textTransform: 'uppercase',
  },

  // ── Link Card (individual bordered row) ─────
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    marginBottom: spacing.SM,
    ...shadows.CARD,
  },
  linkLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.SM,
  },
  linkIconTile: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  linkTitle: {
    flex: 1,
    fontSize: 16, // body-lg from HTML (not BODY_STRONG=17)
    color: colors.INK,
  },

  // ── Bento Banner ────────────────────────────
  bannerRow: {
    flexDirection: 'row',
    gap: spacing.BASE, // 16px gap between banners
    marginTop: spacing.SM,
    marginBottom: spacing.LG,
  },
  banner: {
    flex: 1,
    height: 192, // h-48 = 192px from HTML
    borderRadius: radii.CARD,
    overflow: 'hidden',
    ...shadows.CARD,
  },
  bannerImage: {
    borderRadius: radii.CARD,
  },
  bannerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.BASE, // p-4 = 16px from HTML
    // Gradient approximated with a scrim (from-black/50 to-transparent)
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  bannerCaption: {
    fontSize: 12, // label-md 12px
    fontWeight: '600',
    color: colors.SURFACE,
  },

  // ── Footer ──────────────────────────────────
  footer: {
    alignItems: 'center',
    paddingTop: spacing.XL,
    paddingBottom: spacing.LG,
  },
  versionText: {
    fontSize: 12, // label-md 12px
    fontWeight: '600',
    color: colors.INK_3,
  },
  copyright: {
    fontSize: 11, // label-sm 11px
    color: colors.INK_3,
    opacity: 0.5,
    marginTop: spacing.XS,
  },
});
