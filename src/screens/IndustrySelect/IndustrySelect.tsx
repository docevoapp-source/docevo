import React, { useCallback, useState } from 'react';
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

import { colors, radii, sizes, spacing, typography } from '../../theme/tokens';
import { DocevoLogo } from '../../components/DocevoLogo';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface Industry {
  id: string;
  label: string;
  templates: number;
  icon: IoniconsName;
}

// ── Data ──────────────────────────────────────

const INDUSTRIES: Industry[] = [
  { id: 'photography', label: 'Photography', templates: 7, icon: 'camera-outline' },
  { id: 'events', label: 'Event Management', templates: 7, icon: 'calendar-outline' },
  { id: 'catering', label: 'Catering', templates: 7, icon: 'restaurant-outline' },
  { id: 'makeup', label: 'Makeup', templates: 7, icon: 'brush-outline' },
  { id: 'design', label: 'Design', templates: 7, icon: 'create-outline' },
  { id: 'coaching', label: 'Coaching', templates: 7, icon: 'sparkles-outline' },
];

// ── Industry Card ─────────────────────────────

interface IndustryCardProps {
  item: Industry;
  selected: boolean;
  onPress: (id: string) => void;
}

const IndustryCard = ({ item, selected, onPress }: IndustryCardProps) => (
  <TouchableOpacity
    style={[styles.card, selected && styles.cardSelected]}
    activeOpacity={0.9}
    onPress={() => onPress(item.id)}
    accessibilityRole="button"
    accessibilityState={{ selected }}
    accessibilityLabel={`${item.label}, ${item.templates} templates`}
  >
    <View style={[styles.cardIconBox, selected && styles.cardIconBoxSelected]}>
      <Ionicons name={item.icon} size={28} color={colors.PRIMARY} />
    </View>
    <Text style={styles.cardLabel}>{item.label}</Text>
    <Text style={styles.cardTemplates}>{item.templates} templates</Text>
  </TouchableOpacity>
);

// ── Industry Select Screen ────────────────────

const IndustrySelectScreen = () => {
  const navigation = useNavigation();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleContinue = useCallback(() => {
    if (!selectedId) return;
    (navigation as any).navigate('EmailOtp', { industryId: selectedId });
  }, [navigation, selectedId]);

  const handleSelectIndustry = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* ── Header ───────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={colors.INK} />
        </TouchableOpacity>
        <DocevoLogo size={28} />
        <View style={styles.progressPill}>
          <Text style={styles.progressText}>1 of 4</Text>
        </View>
      </View>

      {/* ── Content ──────────────────────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleBlock}>
          <Text style={styles.title}>What's your business?</Text>
          <Text style={styles.subtitle}>
            We'll set up templates made for your industry.
          </Text>
        </View>

        <View style={styles.grid}>
          {INDUSTRIES.map((item) => (
            <IndustryCard
              key={item.id}
              item={item}
              selected={selectedId === item.id}
              onPress={handleSelectIndustry}
            />
          ))}
        </View>
      </ScrollView>

      {/* ── Sticky Continue ──────────────────── */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            selectedId ? styles.continueActive : styles.continueDisabled,
          ]}
          activeOpacity={selectedId ? 0.85 : 1}
          disabled={!selectedId}
          onPress={handleContinue}
          accessibilityRole="button"
          accessibilityLabel="Continue"
        >
          <Text
            style={[
              styles.continueText,
              selectedId ? styles.continueTextActive : styles.continueTextDisabled,
            ]}
          >
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default IndustrySelectScreen;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.SURFACE,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingVertical: spacing.LG,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPill: {
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS,
    backgroundColor: '#F3F4F6',
    borderRadius: radii.PILL,
  },
  progressText: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: colors.INK_3,
  },

  // Content
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingBottom: 120,
  },
  titleBlock: {
    marginTop: spacing.BASE,
    marginBottom: spacing.LG,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '600',
    color: colors.INK,
    letterSpacing: -0.28,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.INK_3,
    marginTop: spacing.SM,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.BASE,
  },
  card: {
    width: '47%',
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    alignItems: 'flex-start',
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: colors.PRIMARY_CONTAINER,
    backgroundColor: 'rgba(47,90,243,0.05)',
  },
  cardIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.BASE,
  },
  cardIconBoxSelected: {
    backgroundColor: 'rgba(47,90,243,0.10)',
  },
  cardLabel: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.12,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.XS,
  },
  cardTemplates: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    color: colors.INK_3,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.XL,
    paddingBottom: spacing.LG,
    backgroundColor: colors.SURFACE,
  },
  continueButton: {
    width: '100%',
    height: 50,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueActive: {
    backgroundColor: colors.PRIMARY,
    shadowColor: colors.PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  continueDisabled: {
    backgroundColor: colors.SURFACE_2,
    opacity: 0.6,
  },
  continueText: {
    fontSize: typography.BODY,
    fontWeight: '600',
  },
  continueTextActive: {
    color: colors.SURFACE,
  },
  continueTextDisabled: {
    color: colors.INK_2,
  },
});
