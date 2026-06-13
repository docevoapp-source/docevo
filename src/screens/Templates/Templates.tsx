import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { colors, spacing, radii, sizes, shadows, typography } from '../../theme/tokens';
import { TemplateMiniPreview } from '../../components/TemplateMiniPreview';
import { useTemplates, useForkTemplate } from '../../hooks/useTemplates';
import {
  useTemplateCollections,
  useCreateTemplateCollection,
  useRenameTemplateCollection,
  useDeleteTemplateCollection,
} from '../../hooks/useTemplateCollections';
import { deleteTemplate, saveTemplate, getTemplateCollectionCount } from '../../services/database';
import { MultiSelectBar, DeleteConfirmDialog, RenameDialog } from '../../components/FileManagerActions';
import { useTenantContext } from '../../context/TenantContext';
import type { DocType, TemplateSource, Template, TemplateCollection } from '../../types';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

// ── Constants ─────────────────────────────────────

const SCREEN_PADDING = 16;
const CARD_GAP = 12;
const COLL_GAP = 10;
const SCREEN_WIDTH = Dimensions.get('window').width;
const COLL_ITEM_W = (SCREEN_WIDTH - SCREEN_PADDING * 2 - COLL_GAP * 2) / 3;

const DOC_TYPE_ICONS: Record<string, IoniconsName> = {
  quotation: 'document-text',
  invoice: 'receipt',
  receipt: 'card',
  agreement: 'share-social',
  checklist: 'checkbox',
  challan: 'cube',
  feedback: 'chatbubble-ellipses',
  custom: 'document',
};

const DOC_TYPE_COLORS: Record<string, string> = {
  quotation: colors.PRIMARY_CONTAINER,
  invoice: colors.STATUS_FINAL,
  receipt: colors.STATUS_SIGNED,
  agreement: '#F59E0B',
  checklist: '#EC4899',
  challan: '#14B8A6',
  feedback: '#F97316',
  custom: colors.INK_3,
};

const COLLECTION_COLORS = [
  '#2F5AF3', '#22C55E', '#6C5CE7', '#F59E0B',
  '#EC4899', '#14B8A6', '#F97316', '#64748B',
];

type SortOption = 'name' | 'updated' | 'created';
const SORT_LABELS: Record<SortOption, string> = { name: 'Name', updated: 'Updated', created: 'Created' };
type ViewMode = 'grid' | 'list';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const formatDate = (iso: string): string => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

// ── Data types ────────────────────────────────────

interface TemplateItem {
  id: string;
  name: string;
  docType: DocType;
  source: TemplateSource;
  subtitle: string;
  updatedAt: string;
  createdAt: string;
}

const toItem = (t: Template): TemplateItem => ({
  id: t.id,
  name: t.name,
  docType: t.docType,
  source: t.source,
  subtitle: t.subtitle,
  updatedAt: t.updatedAt,
  createdAt: t.createdAt,
});

// ── Checkbox ──────────────────────────────────────

const SelectionCheckbox = ({ selected }: { selected: boolean }) => (
  <View style={[chk.outer, selected && chk.outerSelected]}>
    <View style={[chk.inner, selected && chk.innerSelected]}>
      {selected && <Ionicons name="checkmark" size={15} color={colors.SURFACE} />}
    </View>
  </View>
);

// ── Highlighted text ──────────────────────────────

const HighlightedText = ({ text, query }: { text: string; query: string }) => {
  if (!query.trim()) return <Text style={srch.resultName} numberOfLines={1}>{text}</Text>;
  const lower = text.toLowerCase();
  const lq = query.toLowerCase();
  const parts: { text: string; hl: boolean }[] = [];
  let last = 0;
  let idx = lower.indexOf(lq);
  while (idx !== -1) {
    if (idx > last) parts.push({ text: text.slice(last, idx), hl: false });
    parts.push({ text: text.slice(idx, idx + query.length), hl: true });
    last = idx + query.length;
    idx = lower.indexOf(lq, last);
  }
  if (last < text.length) parts.push({ text: text.slice(last), hl: false });
  return (
    <Text style={srch.resultName} numberOfLines={1}>
      {parts.map((p, i) =>
        p.hl ? <Text key={i} style={srch.highlight}>{p.text}</Text> : <Text key={i}>{p.text}</Text>,
      )}
    </Text>
  );
};

// ── Mini doc preview ──────────────────────────────

const MiniDocPreview = ({ color, iconName }: { color: string; iconName: IoniconsName }) => (
  <View style={prev.container}>
    <View style={[prev.header, { backgroundColor: color }]}>
      <View style={prev.logoBox} />
      <View style={prev.headerLines}>
        <View style={[prev.hLine, { width: 44 }]} />
        <View style={[prev.hLine, { width: 30, opacity: 0.6 }]} />
      </View>
    </View>
    <View style={prev.content}>
      <View style={[prev.line, { width: '75%', backgroundColor: color + '30' }]} />
      <View style={[prev.line, { width: '55%' }]} />
      <View style={{ height: 6 }} />
      <View style={[prev.line, { width: '85%' }]} />
      <View style={[prev.line, { width: '68%' }]} />
      <View style={[prev.line, { width: '72%' }]} />
    </View>
    <View style={[prev.badge, { backgroundColor: color + '22' }]}>
      <Ionicons name={iconName} size={11} color={color} />
    </View>
  </View>
);

// ── Collection card tile ──────────────────────────

const CollectionTile = ({ collection, count, onPress, onLongPress, onMorePress, selectionMode, selected }: {
  collection: TemplateCollection;
  count: number;
  onPress: () => void;
  onLongPress: () => void;
  onMorePress: () => void;
  selectionMode: boolean;
  selected: boolean;
}) => (
  <View style={[coll.wrapper, selected && coll.wrapperSelected]}>
    <TouchableOpacity
      style={coll.card}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.75}
    >
      <View style={[coll.iconBand, { backgroundColor: collection.color }]}>
        <Ionicons name={(collection.icon || 'albums') as IoniconsName} size={26} color="#fff" />
        {selectionMode && (
          <View style={coll.checkPos}><SelectionCheckbox selected={selected} /></View>
        )}
      </View>
      <View style={coll.textPad}>
        <Text style={coll.name} numberOfLines={1}>{collection.name}</Text>
        <Text style={coll.meta}>{count} {count === 1 ? 'tpl' : 'tpls'}</Text>
      </View>
    </TouchableOpacity>
    {!selectionMode && (
      <TouchableOpacity
        style={coll.moreBtn}
        onPress={onMorePress}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        activeOpacity={0.6}
      >
        <Ionicons name="ellipsis-vertical" size={13} color={colors.INK_3} />
      </TouchableOpacity>
    )}
  </View>
);

const CollectionListRow = ({ collection, count, onPress, onLongPress, onMorePress, selectionMode, selected }: {
  collection: TemplateCollection;
  count: number;
  onPress: () => void;
  onLongPress: () => void;
  onMorePress: () => void;
  selectionMode: boolean;
  selected: boolean;
}) => (
  <TouchableOpacity
    style={[lr.row, selected && lr.rowSelected]}
    onPress={onPress}
    onLongPress={onLongPress}
    activeOpacity={0.7}
  >
    {selectionMode && <View style={lr.checkPos}><SelectionCheckbox selected={selected} /></View>}
    <View style={[lr.iconBox, { backgroundColor: collection.color }]}>
      <Ionicons name={(collection.icon || 'albums') as IoniconsName} size={22} color="#fff" />
    </View>
    <View style={lr.textCol}>
      <Text style={lr.name} numberOfLines={1}>{collection.name}</Text>
      <Text style={lr.meta}>{count} {count === 1 ? 'template' : 'templates'}</Text>
    </View>
    {selectionMode ? (
      <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
    ) : (
      <TouchableOpacity onPress={onMorePress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} activeOpacity={0.6}>
        <Ionicons name="ellipsis-vertical" size={18} color={colors.INK_3} />
      </TouchableOpacity>
    )}
  </TouchableOpacity>
);

// ── Template grid card ────────────────────────────

interface CardProps {
  item: TemplateItem;
  template?: Template;
  onPress: () => void;
  onLongPress: () => void;
  onMorePress: () => void;
  selectionMode: boolean;
  selected: boolean;
}

const TemplateCard = ({ item, template, onPress, onLongPress, onMorePress, selectionMode, selected }: CardProps) => {
  const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
  const iconColor = DOC_TYPE_COLORS[item.docType] ?? colors.INK_3;
  const isCustom = item.source === 'custom' || item.source === 'blank';
  return (
    <View style={[card.wrapper, selected && card.wrapperSelected]}>
      <TouchableOpacity
        style={card.container}
        activeOpacity={0.7}
        onPress={onPress}
        onLongPress={onLongPress}
        accessibilityRole="button"
        accessibilityLabel={item.name}
      >
        <View style={card.thumb}>
          {template != null ? (
            <View style={card.thumbClip}>
              <TemplateMiniPreview template={template} />
            </View>
          ) : (
            <MiniDocPreview color={iconColor} iconName={iconName} />
          )}
          {selectionMode && (
            <View style={card.checkPos}><SelectionCheckbox selected={selected} /></View>
          )}
        </View>
        <View style={card.body}>
          <Text style={card.name} numberOfLines={1}>{item.name}</Text>
          <View style={card.footer}>
            {isCustom ? (
              <View style={card.chip}><Text style={card.chipText}>Custom</Text></View>
            ) : <View style={{ flex: 1 }} />}
            {!selectionMode && (
              <TouchableOpacity
                style={card.moreBtn}
                onPress={onMorePress}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.6}
              >
                <Ionicons name="ellipsis-horizontal" size={18} color={colors.INK_3} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const TemplateListRow = ({ item, onPress, onLongPress, onMorePress, selectionMode, selected }: CardProps) => {
  const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
  const iconColor = DOC_TYPE_COLORS[item.docType] ?? colors.INK_3;
  const isCustom = item.source === 'custom' || item.source === 'blank';
  return (
    <TouchableOpacity
      style={[lr.row, selected && lr.rowSelected]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      {selectionMode && <View style={lr.checkPos}><SelectionCheckbox selected={selected} /></View>}
      <View style={[lr.iconBox, { backgroundColor: iconColor + '18' }]}>
        <Ionicons name={iconName} size={24} color={iconColor} />
      </View>
      <View style={lr.textCol}>
        <Text style={lr.name} numberOfLines={1}>{item.name}</Text>
        <Text style={lr.meta}>{isCustom ? 'Custom' : 'Default'}  |  {formatDate(item.updatedAt)}</Text>
      </View>
      {selectionMode ? (
        <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
      ) : (
        <TouchableOpacity onPress={onMorePress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} activeOpacity={0.6}>
          <Ionicons name="ellipsis-vertical" size={18} color={colors.INK_3} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

// ── Section header ────────────────────────────────

const SectionHeader = ({ title, count, accent }: { title: string; count: number; accent?: boolean }) => (
  <View style={s.sectionRow}>
    {accent && <View style={s.sectionAccent} />}
    <Text style={s.sectionTitle}>{title} ({count})</Text>
  </View>
);

// ── Main Screen ───────────────────────────────────

const TemplatesScreen = () => {
  const navigation = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const { tenantId } = useTenantContext();
  const searchInputRef = useRef<TextInput>(null);

  // ── Collection navigation stack (virtual) ──────
  const [collectionStack, setCollectionStack] = useState<Array<{ id: string; name: string }>>([]);
  const currentCollectionId = collectionStack.length > 0 ? collectionStack[collectionStack.length - 1].id : undefined;
  const isInCollection = collectionStack.length > 0;

  // ── UI state ───────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [createSheetVisible, setCreateSheetVisible] = useState(false);
  const [newCollectionVisible, setNewCollectionVisible] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  // ── Data hooks ─────────────────────────────────
  // Inside a collection: show templates in that collection
  // At root: show uncategorized templates (collectionId = null)
  const { templates: allRaw, refresh: refreshTemplates } = useTemplates(undefined);
  const { collections: rawCollections, refresh: refreshCollections } = useTemplateCollections();

  // Memoize collection template counts
  const [collectionCounts, setCollectionCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    const loadCounts = async () => {
      const counts: Record<string, number> = {};
      for (const c of rawCollections) {
        counts[c.id] = await getTemplateCollectionCount(tenantId, c.id);
      }
      setCollectionCounts(counts);
    };
    if (rawCollections.length > 0) { loadCounts().catch(() => {}); }
  }, [rawCollections, tenantId]);

  const refreshAll = useCallback(() => { refreshTemplates(); refreshCollections(); }, [refreshTemplates, refreshCollections]);

  // ── Action hooks ───────────────────────────────
  const { fork } = useForkTemplate();
  const { create: createCollection } = useCreateTemplateCollection();
  const { rename: renameCollection } = useRenameTemplateCollection();
  const { deleteCollection } = useDeleteTemplateCollection();

  // ── Multi-select ───────────────────────────────
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteVisible, setBatchDeleteVisible] = useState(false);

  // ── Template action state ──────────────────────
  const [actionItem, setActionItem] = useState<TemplateItem | null>(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  // ── Collection action state ────────────────────
  const [actionCollection, setActionCollection] = useState<TemplateCollection | null>(null);
  const [showCollectionSheet, setShowCollectionSheet] = useState(false);
  const [showCollectionRename, setShowCollectionRename] = useState(false);
  const [showCollectionDelete, setShowCollectionDelete] = useState(false);

  // ── Current collection action state ───────────
  const [currentCollectionAction, setCurrentCollectionAction] = useState(false);
  const [showCurrentRename, setShowCurrentRename] = useState(false);
  const [showCurrentDelete, setShowCurrentDelete] = useState(false);

  // ── Selection helpers ──────────────────────────

  const enterSelectionMode = useCallback((initialId?: string) => {
    setSelectionMode(true);
    setSelectedIds(initialId ? new Set([initialId]) : new Set());
    navigation.setOptions({ tabBarStyle: { display: 'none' } });
  }, [navigation]);

  const exitSelectionMode = useCallback(() => {
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  // ── Collection navigation ──────────────────────

  const enterCollection = useCallback((id: string, name: string) => {
    setCollectionStack(prev => [...prev, { id, name }]);
    setSearchVisible(false);
    setSearchQuery('');
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const goBack = useCallback(() => {
    setCollectionStack(prev => prev.slice(0, -1));
    setSearchVisible(false);
    setSearchQuery('');
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const goToRoot = useCallback(() => {
    setCollectionStack([]);
    setSearchVisible(false);
    setSearchQuery('');
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  // ── Android back handler ───────────────────────

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (searchVisible) { setSearchVisible(false); setSearchQuery(''); return true; }
      if (selectionMode) { exitSelectionMode(); return true; }
      if (isInCollection) { goBack(); return true; }
      return false;
    });
    return () => handler.remove();
  }, [searchVisible, selectionMode, isInCollection, exitSelectionMode, goBack]);

  // ── Sorting ────────────────────────────────────

  const sortFn = useCallback((a: TemplateItem, b: TemplateItem): number => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    const key = sortBy === 'updated' ? 'updatedAt' : 'createdAt';
    return new Date(b[key]).getTime() - new Date(a[key]).getTime();
  }, [sortBy]);

  const cycleSortOption = useCallback(() => {
    setSortBy(prev => {
      const opts: SortOption[] = ['name', 'updated', 'created'];
      return opts[(opts.indexOf(prev) + 1) % opts.length];
    });
  }, []);

  // ── Data derivation ────────────────────────────

  const allTemplateItems = useMemo((): TemplateItem[] => allRaw.map(toItem), [allRaw]);

  const templateMap = useMemo((): Map<string, Template> => {
    const map = new Map<string, Template>();
    for (const t of allRaw) map.set(t.id, t);
    return map;
  }, [allRaw]);

  // Root: uncategorized templates only
  const uncategorizedItems = useMemo((): TemplateItem[] => {
    const raw = allRaw.filter(t => t.collectionId === null).map(toItem).sort(sortFn);
    return raw;
  }, [allRaw, sortFn]);

  const myUncategorized = useMemo(() => uncategorizedItems.filter(t => t.source === 'custom' || t.source === 'blank'), [uncategorizedItems]);
  const defaultUncategorized = useMemo(() => uncategorizedItems.filter(t => t.source === 'default-fork'), [uncategorizedItems]);

  // Inside collection: templates in that collection
  const collectionTemplateItems = useMemo((): TemplateItem[] => {
    if (!currentCollectionId) return [];
    return allRaw.filter(t => t.collectionId === currentCollectionId).map(toItem).sort(sortFn);
  }, [allRaw, currentCollectionId, sortFn]);

  const collectionMyItems = useMemo(() => collectionTemplateItems.filter(t => t.source === 'custom' || t.source === 'blank'), [collectionTemplateItems]);
  const collectionDefaultItems = useMemo(() => collectionTemplateItems.filter(t => t.source === 'default-fork'), [collectionTemplateItems]);

  // Search results (across all templates)
  const searchResults = useMemo((): TemplateItem[] => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return allTemplateItems.filter(t => t.name.toLowerCase().includes(q));
  }, [searchQuery, allTemplateItems]);

  // Items in current context for multi-select
  const contextItems = isInCollection ? collectionTemplateItems : uncategorizedItems;

  // ── Item interactions ──────────────────────────

  const handleTemplatePress = useCallback((item: TemplateItem) => {
    if (selectionMode) { toggleSelection(item.id); return; }
    navigation.navigate('TemplatePreview', { templateId: item.id });
  }, [selectionMode, toggleSelection, navigation]);

  const handleTemplateLongPress = useCallback((item: TemplateItem) => {
    if (selectionMode) { toggleSelection(item.id); return; }
    enterSelectionMode(item.id);
  }, [selectionMode, toggleSelection, enterSelectionMode]);

  const handleTemplateMorePress = useCallback((item: TemplateItem) => {
    setActionItem(item);
    setShowActionSheet(true);
  }, []);

  const handleCollectionPress = useCallback((c: TemplateCollection) => {
    if (selectionMode) { toggleSelection(`coll-${c.id}`); return; }
    enterCollection(c.id, c.name);
  }, [selectionMode, toggleSelection, enterCollection]);

  const handleCollectionLongPress = useCallback((c: TemplateCollection) => {
    if (selectionMode) { toggleSelection(`coll-${c.id}`); return; }
    enterSelectionMode(`coll-${c.id}`);
  }, [selectionMode, toggleSelection, enterSelectionMode]);

  const handleCollectionMorePress = useCallback((c: TemplateCollection) => {
    setActionCollection(c);
    setShowCollectionSheet(true);
  }, []);

  const handleSelectAll = useCallback(() => {
    if (isInCollection) {
      setSelectedIds(new Set(collectionTemplateItems.map(t => t.id)));
    } else {
      const collIds = rawCollections.map(c => `coll-${c.id}`);
      const tplIds = uncategorizedItems.map(t => t.id);
      setSelectedIds(new Set([...collIds, ...tplIds]));
    }
  }, [isInCollection, collectionTemplateItems, rawCollections, uncategorizedItems]);

  // ── Template actions ───────────────────────────

  const handleTemplateAction = useCallback((action: string) => {
    setShowActionSheet(false);
    if (!actionItem) return;
    switch (action) {
      case 'preview':
        navigation.navigate('TemplatePreview', { templateId: actionItem.id });
        setActionItem(null);
        break;
      case 'customise':
        navigation.navigate('TemplateEditor', {
          baseTemplateId: actionItem.id,
          ...(isInCollection && currentCollectionId ? { collectionId: currentCollectionId } : {}),
        });
        setActionItem(null);
        break;
      case 'duplicate':
        fork(actionItem.id).then(() => refreshAll()).catch(() => {});
        setActionItem(null);
        break;
      case 'rename':
        setShowRename(true);
        break;
      case 'delete':
        setShowDelete(true);
        break;
    }
  }, [actionItem, fork, refreshAll, navigation]);

  const handleRenameSubmit = useCallback(async (newName: string) => {
    if (!actionItem) return;
    const tpl = allRaw.find(t => t.id === actionItem.id);
    if (tpl) {
      await saveTemplate({ ...tpl, name: newName, updatedAt: new Date().toISOString() });
    }
    setShowRename(false);
    setActionItem(null);
    refreshAll();
  }, [actionItem, allRaw, refreshAll]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!actionItem) return;
    try { await deleteTemplate(actionItem.id); } catch {}
    setShowDelete(false);
    setActionItem(null);
    refreshAll();
  }, [actionItem, refreshAll]);

  // ── Collection actions ─────────────────────────

  const handleCollectionAction = useCallback((action: string) => {
    setShowCollectionSheet(false);
    if (!actionCollection) return;
    switch (action) {
      case 'open':
        enterCollection(actionCollection.id, actionCollection.name);
        setActionCollection(null);
        break;
      case 'rename':
        setShowCollectionRename(true);
        break;
      case 'delete':
        setShowCollectionDelete(true);
        break;
    }
  }, [actionCollection, enterCollection]);

  const handleCollectionRenameSubmit = useCallback(async (newName: string) => {
    if (!actionCollection) return;
    await renameCollection(actionCollection.id, newName);
    setShowCollectionRename(false);
    setActionCollection(null);
    refreshAll();
  }, [actionCollection, renameCollection, refreshAll]);

  const handleCollectionDeleteConfirm = useCallback(async () => {
    if (!actionCollection) return;
    await deleteCollection(actionCollection.id);
    setShowCollectionDelete(false);
    setActionCollection(null);
    refreshAll();
  }, [actionCollection, deleteCollection, refreshAll]);

  const handleCurrentCollectionAction = useCallback((action: string) => {
    setCurrentCollectionAction(false);
    switch (action) {
      case 'rename': setShowCurrentRename(true); break;
      case 'delete': setShowCurrentDelete(true); break;
    }
  }, []);

  const handleCurrentCollectionRename = useCallback(async (newName: string) => {
    if (!currentCollectionId) return;
    await renameCollection(currentCollectionId, newName);
    setCollectionStack(prev => prev.map((c, i) => i === prev.length - 1 ? { ...c, name: newName } : c));
    setShowCurrentRename(false);
    refreshAll();
  }, [currentCollectionId, renameCollection, refreshAll]);

  const handleCurrentCollectionDelete = useCallback(async () => {
    if (!currentCollectionId) return;
    await deleteCollection(currentCollectionId);
    setShowCurrentDelete(false);
    goBack();
    refreshAll();
  }, [currentCollectionId, deleteCollection, goBack, refreshAll]);

  // ── Batch actions ──────────────────────────────

  const handleBatchDelete = useCallback(async () => {
    for (const id of Array.from(selectedIds)) {
      if (id.startsWith('coll-')) {
        await deleteCollection(id.slice(5));
      } else {
        try { await deleteTemplate(id); } catch {}
      }
    }
    exitSelectionMode();
    setBatchDeleteVisible(false);
    refreshAll();
  }, [selectedIds, deleteCollection, exitSelectionMode, refreshAll]);

  // ── Create handlers ────────────────────────────

  const handleCreateCollection = useCallback(async () => {
    const name = newCollectionName.trim();
    if (!name) return;
    await createCollection(name);
    setNewCollectionName('');
    setNewCollectionVisible(false);
    refreshAll();
  }, [newCollectionName, createCollection, refreshAll]);

  // ── Renders ────────────────────────────────────

  const renderCard = useCallback((item: TemplateItem) => (
    <TemplateCard
      key={item.id}
      item={item}
      template={templateMap.get(item.id)}
      onPress={() => handleTemplatePress(item)}
      onLongPress={() => handleTemplateLongPress(item)}
      onMorePress={() => handleTemplateMorePress(item)}
      selectionMode={selectionMode}
      selected={selectedIds.has(item.id)}
    />
  ), [handleTemplatePress, handleTemplateLongPress, handleTemplateMorePress, selectionMode, selectedIds, templateMap]);

  const renderRow = useCallback((item: TemplateItem) => (
    <TemplateListRow
      key={item.id}
      item={item}
      onPress={() => handleTemplatePress(item)}
      onLongPress={() => handleTemplateLongPress(item)}
      onMorePress={() => handleTemplateMorePress(item)}
      selectionMode={selectionMode}
      selected={selectedIds.has(item.id)}
    />
  ), [handleTemplatePress, handleTemplateLongPress, handleTemplateMorePress, selectionMode, selectedIds]);

  const renderCollectionTile = useCallback((c: TemplateCollection) => (
    <CollectionTile
      key={c.id}
      collection={c}
      count={collectionCounts[c.id] ?? 0}
      onPress={() => handleCollectionPress(c)}
      onLongPress={() => handleCollectionLongPress(c)}
      onMorePress={() => handleCollectionMorePress(c)}
      selectionMode={selectionMode}
      selected={selectedIds.has(`coll-${c.id}`)}
    />
  ), [handleCollectionPress, handleCollectionLongPress, handleCollectionMorePress, selectionMode, selectedIds, collectionCounts]);

  const renderCollectionRow = useCallback((c: TemplateCollection) => (
    <CollectionListRow
      key={c.id}
      collection={c}
      count={collectionCounts[c.id] ?? 0}
      onPress={() => handleCollectionPress(c)}
      onLongPress={() => handleCollectionLongPress(c)}
      onMorePress={() => handleCollectionMorePress(c)}
      selectionMode={selectionMode}
      selected={selectedIds.has(`coll-${c.id}`)}
    />
  ), [handleCollectionPress, handleCollectionLongPress, handleCollectionMorePress, selectionMode, selectedIds, collectionCounts]);

  const renderSearchRow = useCallback((item: TemplateItem) => {
    const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
    const iconColor = DOC_TYPE_COLORS[item.docType] ?? colors.INK_3;
    const isCustom = item.source === 'custom' || item.source === 'blank';
    return (
      <TouchableOpacity
        key={item.id}
        style={srch.row}
        onPress={() => { setSearchVisible(false); setSearchQuery(''); navigation.navigate('TemplatePreview', { templateId: item.id }); }}
        activeOpacity={0.7}
      >
        <View style={[srch.iconBox, { backgroundColor: iconColor + '18' }]}>
          <Ionicons name={iconName} size={24} color={iconColor} />
        </View>
        <View style={srch.textCol}>
          <HighlightedText text={item.name} query={searchQuery} />
          <Text style={srch.resultMeta}>{isCustom ? 'Custom' : 'Default'}  |  {formatDate(item.updatedAt)}</Text>
        </View>
      </TouchableOpacity>
    );
  }, [searchQuery, navigation]);

  // ── Search overlay ─────────────────────────────

  if (searchVisible) {
    return (
      <SafeAreaView style={s.safeArea} edges={['top']}>
        <View style={srch.topBar}>
          <View style={srch.inputRow}>
            <Ionicons name="search" size={20} color={colors.INK_3} />
            <TextInput
              ref={searchInputRef}
              style={srch.input}
              placeholder="Search templates..."
              placeholderTextColor={colors.INK_3}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
              returnKeyType="search"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={20} color={colors.INK_3} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={() => { setSearchVisible(false); setSearchQuery(''); }} activeOpacity={0.6} style={{ paddingLeft: 12 }}>
            <Text style={srch.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
        {searchQuery.trim().length > 0 && (
          <View style={srch.countRow}>
            <Text style={s.itemCount}>{searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}</Text>
          </View>
        )}
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}>
          {searchQuery.trim().length > 0 ? (
            searchResults.length > 0 ? searchResults.map(renderSearchRow) : (
              <View style={s.emptyContainer}>
                <Ionicons name="search-outline" size={48} color={colors.INK_3} />
                <Text style={s.emptyTitle}>No results</Text>
                <Text style={s.emptySubtitle}>Try a different search term</Text>
              </View>
            )
          ) : (
            <View style={s.emptyContainer}>
              <Ionicons name="search-outline" size={48} color={colors.INK_3} />
              <Text style={s.emptySubtitle}>Type to search templates</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Breadcrumb ─────────────────────────────────

  const BreadcrumbRow = (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.breadcrumbContent}
      style={s.breadcrumbScroll}
    >
      <TouchableOpacity onPress={goToRoot} activeOpacity={0.6}>
        <Text style={[s.breadcrumbLink, collectionStack.length === 0 && s.breadcrumbActive]}>All templates</Text>
      </TouchableOpacity>
      {collectionStack.map((c, index) => (
        <View key={c.id} style={s.breadcrumbSegment}>
          <Ionicons name="play" size={8} color={colors.INK_3} style={{ marginHorizontal: 6 }} />
          <Text style={s.breadcrumbActive} numberOfLines={1}>{c.name}</Text>
        </View>
      ))}
    </ScrollView>
  );

  // ── Main view ──────────────────────────────────

  const totalCount = isInCollection ? collectionTemplateItems.length : (rawCollections.length + uncategorizedItems.length);

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      {/* Top bar */}
      {selectionMode ? (
        <View style={s.topBar}>
          <TouchableOpacity onPress={exitSelectionMode} activeOpacity={0.6} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={s.selectionAction}>Cancel</Text>
          </TouchableOpacity>
          <Text style={s.selectionCount}>{selectedIds.size} selected</Text>
          <TouchableOpacity onPress={handleSelectAll} activeOpacity={0.6} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={s.selectionAction}>Select all</Text>
          </TouchableOpacity>
        </View>
      ) : isInCollection ? (
        <View style={s.topBar}>
          <TouchableOpacity style={s.topBarBtn} onPress={goBack} activeOpacity={0.6}>
            <Ionicons name="arrow-back" size={24} color={colors.INK} />
          </TouchableOpacity>
          <Text style={s.topBarTitle} numberOfLines={1}>{collectionStack[collectionStack.length - 1].name}</Text>
          <View style={s.topBarActions}>
            <TouchableOpacity style={s.topBarBtn} onPress={() => setCreateSheetVisible(true)} activeOpacity={0.6}>
              <Ionicons name="add" size={26} color={colors.INK} />
            </TouchableOpacity>
            <TouchableOpacity style={s.topBarBtn} onPress={() => { setSearchQuery(''); setSearchVisible(true); }} activeOpacity={0.6}>
              <Ionicons name="search" size={22} color={colors.INK} />
            </TouchableOpacity>
            <TouchableOpacity style={s.topBarBtn} onPress={() => setCurrentCollectionAction(true)} activeOpacity={0.6}>
              <Ionicons name="ellipsis-vertical" size={20} color={colors.INK} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={s.topBar}>
          <Text style={s.topBarTitleRoot}>Templates</Text>
          <View style={s.topBarActions}>
            <TouchableOpacity style={s.topBarBtn} onPress={() => setCreateSheetVisible(true)} activeOpacity={0.6}>
              <Ionicons name="add" size={26} color={colors.INK} />
            </TouchableOpacity>
            <TouchableOpacity style={s.topBarBtn} onPress={() => { setSearchQuery(''); setSearchVisible(true); }} activeOpacity={0.6}>
              <Ionicons name="search" size={22} color={colors.INK} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Breadcrumb (inside collection) */}
        {isInCollection && BreadcrumbRow}

        {/* Info row */}
        <View style={s.infoRow}>
          <Text style={s.itemCount}>{totalCount} {isInCollection ? (totalCount === 1 ? 'template' : 'templates') : 'items'} in total</Text>
          <View style={s.infoRight}>
            <TouchableOpacity style={s.viewToggle} onPress={() => setViewMode('grid')} activeOpacity={0.6} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
              <Ionicons name="grid-outline" size={16} color={viewMode === 'grid' ? colors.PRIMARY : colors.INK_3} />
            </TouchableOpacity>
            <TouchableOpacity style={s.viewToggle} onPress={() => setViewMode('list')} activeOpacity={0.6} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
              <Ionicons name="list-outline" size={18} color={viewMode === 'list' ? colors.PRIMARY : colors.INK_3} />
            </TouchableOpacity>
            <TouchableOpacity style={s.sortButton} onPress={cycleSortOption} activeOpacity={0.6} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={s.sortLabel}>{SORT_LABELS[sortBy]}</Text>
              <Ionicons name="swap-vertical" size={14} color={colors.INK_2} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Root view: collections + uncategorized ── */}
        {!isInCollection && (
          <>
            {rawCollections.length > 0 && (
              <>
                <SectionHeader title="COLLECTIONS" count={rawCollections.length} />
                {viewMode === 'grid' ? (
                  <View style={s.collGrid}>{rawCollections.map(renderCollectionTile)}</View>
                ) : (
                  <View>{rawCollections.map(renderCollectionRow)}</View>
                )}
              </>
            )}

            {myUncategorized.length > 0 && (
              <>
                <SectionHeader title="MY TEMPLATES" count={myUncategorized.length} accent />
                {viewMode === 'grid' ? (
                  <View style={s.grid}>{myUncategorized.map(renderCard)}</View>
                ) : (
                  <View>{myUncategorized.map(renderRow)}</View>
                )}
              </>
            )}

            {defaultUncategorized.length > 0 && (
              <>
                <SectionHeader title="DEFAULT TEMPLATES" count={defaultUncategorized.length} />
                {viewMode === 'grid' ? (
                  <View style={s.grid}>{defaultUncategorized.map(renderCard)}</View>
                ) : (
                  <View>{defaultUncategorized.map(renderRow)}</View>
                )}
              </>
            )}

            {rawCollections.length === 0 && uncategorizedItems.length === 0 && (
              <View style={s.emptyContainer}>
                <Ionicons name="color-palette-outline" size={56} color={colors.INK_3} />
                <Text style={s.emptyTitle}>No templates yet</Text>
                <Text style={s.emptySubtitle}>Tap + to create a collection or template</Text>
              </View>
            )}
          </>
        )}

        {/* ── Collection view: templates in collection ── */}
        {isInCollection && (
          <>
            {collectionMyItems.length > 0 && (
              <>
                <SectionHeader title="MY TEMPLATES" count={collectionMyItems.length} accent />
                {viewMode === 'grid' ? (
                  <View style={s.grid}>{collectionMyItems.map(renderCard)}</View>
                ) : (
                  <View>{collectionMyItems.map(renderRow)}</View>
                )}
              </>
            )}

            {collectionDefaultItems.length > 0 && (
              <>
                <SectionHeader title="DEFAULT TEMPLATES" count={collectionDefaultItems.length} />
                {viewMode === 'grid' ? (
                  <View style={s.grid}>{collectionDefaultItems.map(renderCard)}</View>
                ) : (
                  <View>{collectionDefaultItems.map(renderRow)}</View>
                )}
              </>
            )}

            {collectionTemplateItems.length === 0 && (
              <View style={s.emptyContainer}>
                <Ionicons name="albums-outline" size={56} color={colors.INK_3} />
                <Text style={s.emptyTitle}>Collection is empty</Text>
                <Text style={s.emptySubtitle}>Tap + to add a template here</Text>
              </View>
            )}
          </>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Multi-select bar */}
      {selectionMode && (
        <MultiSelectBar count={selectedIds.size} onDelete={() => setBatchDeleteVisible(true)} />
      )}

      {/* FAB */}
      {!selectionMode && (
        <TouchableOpacity style={[s.fab, { bottom: 16 }]} onPress={() => setCreateSheetVisible(true)} activeOpacity={0.85}>
          <Ionicons name="add" size={30} color={colors.SURFACE} />
        </TouchableOpacity>
      )}

      {/* ── Create sheet ── */}
      <Modal visible={createSheetVisible} transparent animationType="slide" onRequestClose={() => setCreateSheetVisible(false)}>
        <View style={sh.root}>
          <Pressable style={sh.overlay} onPress={() => setCreateSheetVisible(false)} />
          <View style={[sh.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
            <View style={sh.grabber} />
            <Text style={sh.title}>Create new</Text>
            {!isInCollection && (
              <TouchableOpacity style={sh.row} activeOpacity={0.7} onPress={() => { setCreateSheetVisible(false); setNewCollectionVisible(true); }}>
                <View style={sh.iconBox}><Ionicons name="albums-outline" size={22} color={colors.PRIMARY} /></View>
                <Text style={sh.rowLabel}>New Collection</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
              </TouchableOpacity>
            )}
            <TouchableOpacity style={sh.row} activeOpacity={0.7} onPress={() => { setCreateSheetVisible(false); navigation.navigate('TemplateEditor', isInCollection ? { collectionId: currentCollectionId } : {}); }}>
              <View style={sh.iconBox}><Ionicons name="document-outline" size={22} color={colors.PRIMARY} /></View>
              <Text style={sh.rowLabel}>New Template</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── New collection dialog ── */}
      <Modal visible={newCollectionVisible} transparent animationType="fade" onRequestClose={() => { setNewCollectionVisible(false); setNewCollectionName(''); }}>
        <Pressable style={dlg.overlay} onPress={() => { setNewCollectionVisible(false); setNewCollectionName(''); }}>
          <Pressable style={dlg.card} onPress={e => e.stopPropagation()}>
            <Text style={dlg.title}>New Collection</Text>
            <TextInput
              style={dlg.input}
              placeholder="Collection name"
              placeholderTextColor={colors.INK_3}
              value={newCollectionName}
              onChangeText={setNewCollectionName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreateCollection}
            />
            <View style={dlg.actions}>
              <TouchableOpacity style={dlg.btnCancel} onPress={() => { setNewCollectionVisible(false); setNewCollectionName(''); }}>
                <Text style={dlg.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[dlg.btnCreate, !newCollectionName.trim() && dlg.btnDisabled]} onPress={handleCreateCollection} disabled={!newCollectionName.trim()}>
                <Text style={dlg.btnCreateText}>Create</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Template action sheet ── */}
      <Modal visible={showActionSheet} transparent animationType="slide" onRequestClose={() => { setShowActionSheet(false); setActionItem(null); }}>
        <View style={sh.root}>
          <Pressable style={sh.overlay} onPress={() => { setShowActionSheet(false); setActionItem(null); }} />
          <View style={[sh.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
            <View style={sh.grabber} />
            {actionItem != null && <Text style={sh.sheetItemName} numberOfLines={1}>{actionItem.name}</Text>}
            {TEMPLATE_ACTIONS.map(a => (
              <TouchableOpacity key={a.key} style={sh.row} activeOpacity={0.7} onPress={() => handleTemplateAction(a.key)}>
                <View style={[sh.iconBox, a.danger && sh.iconBoxDanger]}>
                  <Ionicons name={a.icon} size={22} color={a.danger ? colors.DANGER : colors.PRIMARY} />
                </View>
                <Text style={[sh.rowLabel, a.danger && sh.rowLabelDanger]}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* ── Collection action sheet ── */}
      <Modal visible={showCollectionSheet} transparent animationType="slide" onRequestClose={() => { setShowCollectionSheet(false); setActionCollection(null); }}>
        <View style={sh.root}>
          <Pressable style={sh.overlay} onPress={() => { setShowCollectionSheet(false); setActionCollection(null); }} />
          <View style={[sh.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
            <View style={sh.grabber} />
            {actionCollection != null && <Text style={sh.sheetItemName} numberOfLines={1}>{actionCollection.name}</Text>}
            {COLLECTION_ACTIONS.map(a => (
              <TouchableOpacity key={a.key} style={sh.row} activeOpacity={0.7} onPress={() => handleCollectionAction(a.key)}>
                <View style={[sh.iconBox, a.danger && sh.iconBoxDanger]}>
                  <Ionicons name={a.icon} size={22} color={a.danger ? colors.DANGER : colors.PRIMARY} />
                </View>
                <Text style={[sh.rowLabel, a.danger && sh.rowLabelDanger]}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* ── Current collection action sheet ── */}
      <Modal visible={currentCollectionAction} transparent animationType="slide" onRequestClose={() => setCurrentCollectionAction(false)}>
        <View style={sh.root}>
          <Pressable style={sh.overlay} onPress={() => setCurrentCollectionAction(false)} />
          <View style={[sh.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
            <View style={sh.grabber} />
            <Text style={sh.sheetItemName} numberOfLines={1}>{collectionStack[collectionStack.length - 1]?.name ?? ''}</Text>
            {CURRENT_COLLECTION_ACTIONS.map(a => (
              <TouchableOpacity key={a.key} style={sh.row} activeOpacity={0.7} onPress={() => handleCurrentCollectionAction(a.key)}>
                <View style={[sh.iconBox, a.danger && sh.iconBoxDanger]}>
                  <Ionicons name={a.icon} size={22} color={a.danger ? colors.DANGER : colors.PRIMARY} />
                </View>
                <Text style={[sh.rowLabel, a.danger && sh.rowLabelDanger]}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* ── Dialogs ── */}
      <RenameDialog visible={showRename} currentName={actionItem?.name ?? ''} itemKind="document" onClose={() => { setShowRename(false); setActionItem(null); }} onRename={handleRenameSubmit} />
      <DeleteConfirmDialog visible={showDelete} onClose={() => { setShowDelete(false); setActionItem(null); }} onDelete={handleDeleteConfirm} />

      <RenameDialog visible={showCollectionRename} currentName={actionCollection?.name ?? ''} itemKind="folder" onClose={() => { setShowCollectionRename(false); setActionCollection(null); }} onRename={handleCollectionRenameSubmit} />
      <DeleteConfirmDialog visible={showCollectionDelete} onClose={() => { setShowCollectionDelete(false); setActionCollection(null); }} onDelete={handleCollectionDeleteConfirm} />

      <RenameDialog visible={showCurrentRename} currentName={collectionStack[collectionStack.length - 1]?.name ?? ''} itemKind="folder" onClose={() => setShowCurrentRename(false)} onRename={handleCurrentCollectionRename} />
      <DeleteConfirmDialog visible={showCurrentDelete} onClose={() => setShowCurrentDelete(false)} onDelete={handleCurrentCollectionDelete} />

      <DeleteConfirmDialog visible={batchDeleteVisible} itemCount={selectedIds.size} onClose={() => setBatchDeleteVisible(false)} onDelete={handleBatchDelete} />
    </SafeAreaView>
  );
};

export default TemplatesScreen;

// ── Action definitions ────────────────────────────

const TEMPLATE_ACTIONS: Array<{ key: string; icon: IoniconsName; label: string; danger?: boolean }> = [
  { key: 'preview', icon: 'eye-outline', label: 'Preview' },
  { key: 'customise', icon: 'color-palette-outline', label: 'Customise' },
  { key: 'rename', icon: 'pencil-outline', label: 'Rename' },
  { key: 'duplicate', icon: 'copy-outline', label: 'Duplicate' },
  { key: 'delete', icon: 'trash-outline', label: 'Delete', danger: true },
];

const COLLECTION_ACTIONS: Array<{ key: string; icon: IoniconsName; label: string; danger?: boolean }> = [
  { key: 'open', icon: 'folder-open-outline', label: 'Open' },
  { key: 'rename', icon: 'pencil-outline', label: 'Rename' },
  { key: 'delete', icon: 'trash-outline', label: 'Delete', danger: true },
];

const CURRENT_COLLECTION_ACTIONS: Array<{ key: string; icon: IoniconsName; label: string; danger?: boolean }> = [
  { key: 'rename', icon: 'pencil-outline', label: 'Rename Collection' },
  { key: 'delete', icon: 'trash-outline', label: 'Delete Collection', danger: true },
];

// ── Checkbox styles ───────────────────────────────

const chk = StyleSheet.create({
  outer: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  outerSelected: { backgroundColor: 'transparent' },
  inner: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.BORDER, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.SURFACE },
  innerSelected: { backgroundColor: colors.PRIMARY, borderColor: colors.PRIMARY },
});

// ── Mini preview styles ───────────────────────────

const prev = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden', borderTopLeftRadius: radii.CARD, borderTopRightRadius: radii.CARD, backgroundColor: '#F1F3F8' },
  header: { height: 30, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 6 },
  logoBox: { width: 16, height: 16, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  headerLines: { gap: 3, flex: 1 },
  hLine: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.9)' },
  content: { flex: 1, paddingHorizontal: 8, paddingVertical: 7, gap: 5 },
  line: { height: 3, borderRadius: 2, backgroundColor: colors.BORDER },
  badge: { position: 'absolute', bottom: 7, right: 7, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});

// ── Collection tile styles ────────────────────────

const coll = StyleSheet.create({
  wrapper: { width: COLL_ITEM_W },
  wrapperSelected: { opacity: 0.85 },
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    overflow: 'hidden',
    ...shadows.CARD,
  },
  iconBand: { height: 56, alignItems: 'center', justifyContent: 'center' },
  checkPos: { position: 'absolute', bottom: 4, right: 4, zIndex: 10 },
  textPad: { paddingHorizontal: 8, paddingTop: 7, paddingBottom: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.BORDER },
  name: { fontSize: 11, fontWeight: '700', color: colors.INK, lineHeight: 15 },
  meta: { fontSize: 10, color: colors.INK_3, marginTop: 2 },
  moreBtn: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.8)' },
});

// ── Grid card styles ──────────────────────────────

const card = StyleSheet.create({
  wrapper: { width: '50%', paddingHorizontal: CARD_GAP / 2, marginBottom: CARD_GAP },
  wrapperSelected: { opacity: 0.85 },
  container: {},
  thumb: { height: 110, borderTopLeftRadius: radii.CARD, borderTopRightRadius: radii.CARD, overflow: 'hidden' },
  thumbClip: { flex: 1, borderTopLeftRadius: radii.CARD, borderTopRightRadius: radii.CARD, overflow: 'hidden' },
  checkPos: { position: 'absolute', bottom: 6, right: 6 },
  body: {
    backgroundColor: colors.SURFACE,
    borderBottomLeftRadius: radii.CARD, borderBottomRightRadius: radii.CARD,
    paddingHorizontal: spacing.MD, paddingTop: spacing.SM, paddingBottom: spacing.SM,
    borderWidth: 1, borderTopWidth: 0, borderColor: colors.BORDER,
    height: 58, justifyContent: 'space-between',
    ...shadows.CARD,
  },
  name: { fontSize: typography.CAPTION, fontWeight: '600', color: colors.INK, lineHeight: 18 },
  footer: { flexDirection: 'row', alignItems: 'center', height: 24 },
  chip: { backgroundColor: colors.ACCENT_CUSTOM + '18', paddingHorizontal: spacing.SM, paddingVertical: 2, borderRadius: radii.PILL, alignSelf: 'flex-start' },
  chipText: { fontSize: typography.MICRO, fontWeight: '600', color: colors.ACCENT_CUSTOM },
  moreBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' },
});

// ── List row styles ───────────────────────────────

const lr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SCREEN_PADDING, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.BORDER },
  rowSelected: { backgroundColor: colors.PRIMARY + '08' },
  checkPos: { marginRight: 12 },
  iconBox: { width: 48, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  textCol: { flex: 1, marginRight: 8 },
  name: { fontSize: 15, fontWeight: '600', color: colors.INK },
  meta: { fontSize: 12, color: colors.INK_3, marginTop: 3 },
});

// ── Search styles ─────────────────────────────────

const srch = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SCREEN_PADDING, height: 52 },
  inputRow: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.SURFACE, borderWidth: 1, borderColor: colors.BORDER, borderRadius: radii.PILL, paddingHorizontal: 14, height: 42, gap: 8 },
  input: { flex: 1, fontSize: 15, color: colors.INK, paddingVertical: 0, ...Platform.select({ android: { paddingVertical: 0 } }) },
  cancelText: { fontSize: 15, fontWeight: '600', color: colors.PRIMARY },
  countRow: { paddingHorizontal: SCREEN_PADDING, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SCREEN_PADDING, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.BORDER },
  iconBox: { width: 48, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  textCol: { flex: 1, marginRight: 8 },
  resultName: { fontSize: 15, fontWeight: '600', color: colors.INK },
  highlight: { color: colors.PRIMARY },
  resultMeta: { fontSize: 12, color: colors.INK_3, marginTop: 3 },
});

// ── Main layout styles ────────────────────────────

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.BG },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SCREEN_PADDING },
  topBarTitleRoot: { fontSize: 20, fontWeight: '700', color: colors.INK, flex: 1 },
  topBarTitle: { fontSize: 18, fontWeight: '700', color: colors.INK, flex: 1, marginLeft: 4 },
  topBarActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  topBarBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  selectionAction: { fontSize: 16, fontWeight: '600', color: colors.PRIMARY },
  selectionCount: { fontSize: 17, fontWeight: '700', color: colors.INK },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: SCREEN_PADDING, paddingTop: 4 },
  breadcrumbScroll: { marginBottom: 8, marginHorizontal: -SCREEN_PADDING, paddingHorizontal: SCREEN_PADDING },
  breadcrumbContent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  breadcrumbSegment: { flexDirection: 'row', alignItems: 'center' },
  breadcrumbLink: { fontSize: 13, fontWeight: '600', color: colors.INK_3 },
  breadcrumbActive: { fontSize: 13, fontWeight: '600', color: colors.PRIMARY },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  itemCount: { fontSize: 13, color: colors.INK_3, fontWeight: '500' },
  infoRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  viewToggle: { padding: 4 },
  sortButton: { flexDirection: 'row', alignItems: 'center' },
  sortLabel: { fontSize: 13, fontWeight: '600', color: colors.INK_2 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.MD, marginTop: spacing.SM },
  sectionAccent: { width: 4, height: 18, borderRadius: 2, backgroundColor: colors.ACCENT_CUSTOM, marginRight: spacing.SM },
  sectionTitle: { fontSize: typography.CAPTION, fontWeight: '700', color: colors.INK_2, letterSpacing: 0.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -(CARD_GAP / 2), marginBottom: spacing.SM },
  collGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: COLL_GAP, marginBottom: spacing.SM },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.INK, marginTop: 16 },
  emptySubtitle: { fontSize: 13, color: colors.INK_3, textAlign: 'center', marginTop: 6 },
  fab: { position: 'absolute', right: 20, width: sizes.CREATE_BUTTON, height: sizes.CREATE_BUTTON, borderRadius: sizes.CREATE_BUTTON / 2, backgroundColor: colors.PRIMARY, alignItems: 'center', justifyContent: 'center', shadowColor: colors.PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 6 },
});

// ── Bottom sheet / dialog styles ──────────────────

const sh = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  panel: { backgroundColor: colors.SURFACE, borderTopLeftRadius: radii.SHEET, borderTopRightRadius: radii.SHEET, paddingHorizontal: spacing.SCREEN_GUTTER, paddingTop: spacing.MD, ...shadows.SHEET },
  grabber: { width: 40, height: 4, borderRadius: radii.PILL, backgroundColor: colors.SURFACE_2, alignSelf: 'center', marginBottom: spacing.BASE },
  title: { fontSize: 20, fontWeight: '600', color: colors.INK, marginBottom: spacing.MD },
  sheetItemName: { fontSize: 15, fontWeight: '600', color: colors.INK_2, marginBottom: spacing.MD },
  row: { flexDirection: 'row', alignItems: 'center', height: sizes.LIST_ROW_MIN },
  iconBox: { width: sizes.ICON_BOX, height: sizes.ICON_BOX, borderRadius: radii.INPUT, backgroundColor: colors.PRIMARY + '1A', alignItems: 'center', justifyContent: 'center', marginRight: spacing.BASE },
  iconBoxDanger: { backgroundColor: colors.DANGER + '1A' },
  rowLabel: { flex: 1, fontSize: 16, fontWeight: '500', color: colors.INK },
  rowLabelDanger: { color: colors.DANGER },
});

const dlg = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', padding: spacing.LG },
  card: { backgroundColor: colors.SURFACE, borderRadius: radii.CARD, padding: spacing.LG, width: '100%' },
  title: { fontSize: 18, fontWeight: '700', color: colors.INK, marginBottom: spacing.BASE },
  input: { height: sizes.INPUT_HEIGHT, borderWidth: 1, borderColor: colors.BORDER, borderRadius: radii.INPUT, paddingHorizontal: spacing.BASE, fontSize: 15, color: colors.INK, marginBottom: spacing.LG },
  actions: { flexDirection: 'row', gap: spacing.MD },
  btnCancel: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.BUTTON, borderWidth: 1, borderColor: colors.BORDER },
  btnCancelText: { fontSize: 15, fontWeight: '600', color: colors.INK_2 },
  btnCreate: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.BUTTON, backgroundColor: colors.PRIMARY },
  btnCreateText: { fontSize: 15, fontWeight: '600', color: colors.SURFACE },
  btnDisabled: { backgroundColor: colors.INK_3 },
});
