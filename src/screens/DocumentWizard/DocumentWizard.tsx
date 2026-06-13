// ──────────────────────────────────────────────
// Docevo — D-02 New Document Wizard
// ──────────────────────────────────────────────
// Matches designs/stitch/new-document-wizard.html:
// modal-style screen with an X-close header, search,
// filter chips, "Recently used / My Templates /
// Default Templates" sections of template cards, a
// sticky "Save in: <folder>" destination row and a
// primary "Create Document" button. On create the
// chosen template routes to the Editor.
// ──────────────────────────────────────────────

import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';

import { colors, typography, spacing, radii, sizes, shadows } from '../../theme/tokens';
import type { DocType, RootStackParamList, Template } from '../../types';
import { DocevoLogo } from '../../components/DocevoLogo';
import { TemplateMiniPreview } from '../../components/TemplateMiniPreview';
import { useTemplates } from '../../hooks/useTemplates';
import { useCreateDocument } from '../../hooks/useDocuments';
import { useFolder } from '../../hooks/useFolders';

// ── Filter Chips ─────────────────────────────

type FilterKey = 'all' | 'quotation' | 'invoice' | 'agreement' | 'letter';

interface FilterChip {
  key: FilterKey;
  label: string;
}

const FILTERS: FilterChip[] = [
  { key: 'all', label: 'All' },
  { key: 'quotation', label: 'Quotation' },
  { key: 'invoice', label: 'Invoice' },
  { key: 'agreement', label: 'Agreement' },
  { key: 'letter', label: 'Letter' },
];

// ── Helpers ───────────────────────────────────

const docTypeToFilter = (docType: DocType): FilterKey => {
  if (docType === 'quotation') return 'quotation';
  if (docType === 'invoice') return 'invoice';
  if (docType === 'agreement') return 'agreement';
  return 'letter';
};

// ── Template Thumbnail ────────────────────────

interface ThumbProps {
  template: Template;
  selected: boolean;
  width: number | undefined;
  centerLabel: boolean;
  onPress: () => void;
}

const TemplateThumb = ({ template, selected, width, centerLabel, onPress }: ThumbProps) => (
  <Pressable
    onPress={onPress}
    style={width !== undefined ? { width } : styles.gridItem}
    accessibilityLabel={`Select template ${template.name}`}
    accessibilityRole="button"
  >
    {({ pressed }) => (
      <View>
        <View
          style={[
            styles.thumbCard,
            selected && styles.thumbCardSelected,
            pressed && styles.thumbCardPressed,
          ]}
        >
          <View style={styles.thumbPreviewWrap}>
            <TemplateMiniPreview template={template} />
          </View>
          {selected && (
            <View style={styles.thumbCheck}>
              <Ionicons name="checkmark-circle" size={22} color={colors.PRIMARY} />
            </View>
          )}
        </View>
        <Text
          style={[styles.thumbLabel, centerLabel && styles.thumbLabelCenter]}
          numberOfLines={1}
        >
          {template.name}
        </Text>
      </View>
    )}
  </Pressable>
);

// ── Main Screen ──────────────────────────────

const DocumentWizardScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'DocumentWizard'>>();
  const folderId = route.params?.folderId;

  const insets = useSafeAreaInsets();
  const { templates, myTemplates: rawMyTemplates, defaultTemplates: rawDefaultTemplates, loading: templatesLoading } = useTemplates();
  const { create } = useCreateDocument();
  const { folder } = useFolder(folderId);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const matchesFilter = useCallback(
    (template: { name: string; docType: DocType }): boolean => {
      const query = searchQuery.toLowerCase().trim();
      const passesQuery = query.length === 0 || template.name.toLowerCase().includes(query);
      const passesFilter = activeFilter === 'all' || docTypeToFilter(template.docType) === activeFilter;
      return passesQuery && passesFilter;
    },
    [searchQuery, activeFilter],
  );

  const recentlyUsed = useMemo(() => templates.slice(0, 3).filter(matchesFilter), [templates, matchesFilter]);
  const myTemplates = useMemo(() => rawMyTemplates.filter(matchesFilter), [rawMyTemplates, matchesFilter]);
  const defaultTemplates = useMemo(
    () => rawDefaultTemplates.filter(matchesFilter),
    [rawDefaultTemplates, matchesFilter],
  );

  const hasResults =
    recentlyUsed.length > 0 || myTemplates.length > 0 || defaultTemplates.length > 0;

  const handleCreate = useCallback(async () => {
    const templateId = selectedId ?? templates[0]?.id;
    if (!templateId) return;
    setCreating(true);
    try {
      const docId = await create(templateId, folderId);
      (navigation as { navigate: (name: string, params: object) => void }).navigate('Editor', {
        documentId: docId,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to create document. Please try again.');
    } finally {
      setCreating(false);
    }
  }, [navigation, selectedId, templates, create, folderId]);

  const renderGrid = useCallback(
    (templates: Template[]) => (
      <View style={styles.grid}>
        {templates.map((template) => (
          <TemplateThumb
            key={template.id}
            template={template}
            selected={selectedId === template.id}
            width={undefined}
            centerLabel
            onPress={() => setSelectedId(template.id)}
          />
        ))}
      </View>
    ),
    [selectedId],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Modal Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.6}
          accessibilityLabel="Close"
          accessibilityRole="button"
        >
          <Ionicons name="close" size={24} color={colors.INK} />
        </TouchableOpacity>
        <View style={styles.headerBrand}>
          <DocevoLogo size={22} />
        </View>
        <View style={styles.closeButton} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 160 + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Search */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons
              name="search"
              size={20}
              color={colors.INK_3}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search templates"
              placeholderTextColor={colors.INK_3}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="while-editing"
              accessibilityLabel="Search templates"
            />
          </View>
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={styles.chipsScroll}
          keyboardShouldPersistTaps="handled"
        >
          {FILTERS.map((chip) => {
            const active = activeFilter === chip.key;
            return (
              <TouchableOpacity
                key={chip.key}
                style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
                onPress={() => setActiveFilter(chip.key)}
                activeOpacity={0.7}
                accessibilityLabel={`Filter by ${chip.label}`}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[
                    styles.chipText,
                    active ? styles.chipTextActive : styles.chipTextInactive,
                  ]}
                >
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Recently Used */}
        {recentlyUsed.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Recently Used</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentsRow}
              keyboardShouldPersistTaps="handled"
            >
              {recentlyUsed.map((template) => (
                <View key={template.id} style={styles.recentItem}>
                  <TemplateThumb
                    template={template}
                    selected={selectedId === template.id}
                    width={144}
                    centerLabel={false}
                    onPress={() => setSelectedId(template.id)}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* My Templates */}
        {myTemplates.length > 0 && (
          <View style={[styles.section, styles.sectionGutter]}>
            <Text style={styles.sectionLabel}>My Templates</Text>
            {renderGrid(myTemplates)}
          </View>
        )}

        {/* Default Templates */}
        {defaultTemplates.length > 0 && (
          <View style={[styles.section, styles.sectionGutter]}>
            <Text style={styles.sectionLabel}>Default Templates</Text>
            {renderGrid(defaultTemplates)}
          </View>
        )}

        {/* Empty State */}
        {!hasResults && (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={48} color={colors.INK_3} />
            <Text style={styles.emptyTitle}>No templates found</Text>
            <Text style={styles.emptySubtitle}>Try a different search or filter</Text>
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom: destination + CTA */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
        <TouchableOpacity
          style={styles.destinationRow}
          activeOpacity={0.7}
          accessibilityLabel="Change save destination"
          accessibilityRole="button"
        >
          <View style={styles.destinationLeft}>
            <Ionicons name="folder" size={20} color={colors.PRIMARY} />
            <Text style={styles.destinationText}>
              Save in:{' '}
              <Text style={styles.destinationFolder}>
                {folder?.name ?? 'Root'}
              </Text>
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={colors.INK_3} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.createButton, creating && { opacity: 0.7 }]}
          onPress={handleCreate}
          activeOpacity={0.85}
          disabled={creating || templatesLoading}
          accessibilityLabel="Create document"
          accessibilityRole="button"
        >
          {creating ? (
            <ActivityIndicator size="small" color={colors.SURFACE} />
          ) : (
            <Text style={styles.createButtonText}>Create Document</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default DocumentWizardScreen;

// ── Styles ───────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingVertical: spacing.BASE,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  headerTitle: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK,
  },

  scrollContent: {
    flexGrow: 1,
  },

  // Search
  searchContainer: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    marginTop: spacing.SM,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.SURFACE,
    borderWidth: 1,
    borderColor: '#C4C5D8', // outline-variant from Stitch design
    borderRadius: radii.INPUT,
    paddingHorizontal: spacing.BASE,
    height: sizes.INPUT_HEIGHT,
  },
  searchIcon: {
    marginRight: spacing.MD,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.BODY,
    color: colors.INK,
    paddingVertical: 0,
    ...Platform.select({
      android: { paddingVertical: 0 },
    }),
  },

  // Filter chips
  chipsScroll: {
    marginTop: spacing.BASE,
  },
  chipsRow: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    gap: spacing.SM,
  },
  chip: {
    paddingHorizontal: 20, // px-5 = 20px from Stitch design
    height: 38,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.PRIMARY_CONTAINER,
  },
  chipInactive: {
    backgroundColor: colors.SURFACE,
    borderWidth: 1,
    borderColor: '#C4C5D8', // outline-variant from Stitch design
  },
  chipText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.SURFACE,
  },
  chipTextInactive: {
    color: colors.INK_2,
  },

  // Sections
  section: {
    marginTop: spacing.LG,
  },
  sectionGutter: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
  },
  sectionLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.SM,
    paddingHorizontal: spacing.SCREEN_GUTTER,
  },

  // Recently used (horizontal)
  recentsRow: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    gap: spacing.BASE,
  },
  recentItem: {
    marginRight: 0,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: spacing.BASE,
  },

  // Thumb card (3:4 paper) – border-outline-variant/30
  thumbCard: {
    aspectRatio: 3 / 4,
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: '#C4C5D84D', // outline-variant at 30% opacity
    overflow: 'hidden',
    ...shadows.CARD,
  },
  thumbCardSelected: {
    borderWidth: 2,
    borderColor: colors.PRIMARY,
  },
  thumbCardPressed: {
    opacity: 0.85,
  },
  thumbPreviewWrap: {
    flex: 1,
    overflow: 'hidden',
  },
  thumbCheck: {
    position: 'absolute',
    top: spacing.SM,
    right: spacing.SM,
    backgroundColor: colors.SURFACE,
    borderRadius: radii.PILL,
  },
  thumbLabel: {
    marginTop: spacing.SM,
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK,
  },
  thumbLabelCenter: {
    textAlign: 'center',
  },

  // Empty
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.XXL,
    paddingHorizontal: spacing.LG,
  },
  emptyTitle: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK,
    marginTop: spacing.BASE,
  },
  emptySubtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    textAlign: 'center',
    marginTop: spacing.SM,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1,
    borderTopColor: '#C4C5D84D', // outline-variant/30 from Stitch design
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.BASE,
    ...shadows.SHEET,
  },
  destinationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.BASE,
    paddingHorizontal: spacing.XS,
  },
  destinationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
    flexShrink: 1,
  },
  destinationText: {
    fontSize: typography.BODY,
    color: colors.INK,
  },
  destinationFolder: {
    fontWeight: '600',
  },
  createButton: {
    height: sizes.BUTTON_HEIGHT,
    backgroundColor: colors.PRIMARY_CONTAINER,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
