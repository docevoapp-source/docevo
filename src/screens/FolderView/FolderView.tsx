import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';

import { colors, spacing, radii, sizes, shadows } from '../../theme/tokens';
import { useDocuments, useMoveDocument, useDuplicateDocument, useRenameDocument, useDeleteDocument } from '../../hooks/useDocuments';
import { useFolders, useFolder, useCreateFolder, useRenameFolder, useMoveFolder, useCopyFolderTo, useDeleteFolder } from '../../hooks/useFolders';
import { getFolderItemCounts } from '../../services/database';
import { useTenantContext } from '../../context/TenantContext';
import {
  ItemActionSheet,
  DetailsSheet,
  RenameDialog,
  DeleteConfirmDialog,
  FolderPickerModal,
  NewFolderDialog,
  MultiSelectBar,
} from '../../components/FileManagerActions';
import type { ActionableItem } from '../../components/FileManagerActions';
import type { DocType, DocumentStatus, Document as AppDocument, Folder, DocumentsStackParamList } from '../../types';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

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

const STATUS_COLORS: Record<DocumentStatus, string> = {
  draft: colors.INK_3,
  final: colors.STATUS_FINAL,
  shared: colors.STATUS_SHARED,
  signed: colors.STATUS_SIGNED,
};

type SortOption = 'name' | 'updated' | 'created';
const SORT_LABELS: Record<SortOption, string> = { name: 'Filename', updated: 'Updated', created: 'Created' };
type ViewMode = 'grid' | 'list';

const NUM_COLUMNS = 3;
const GRID_GAP = 12;
const SCREEN_PADDING = 16;
const ITEM_WIDTH = (Dimensions.get('window').width - SCREEN_PADDING * 2 - GRID_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

// ── Data types ──────────────────────────────

interface FolderItem {
  id: string;
  kind: 'folder';
  name: string;
  itemCount: number;
  updatedAt: string;
  createdAt: string;
}

interface DocumentItem {
  id: string;
  kind: 'document';
  title: string;
  docType: DocType;
  templateName: string;
  status: DocumentStatus;
  updatedAt: string;
  createdAt: string;
  docNumber: string | null;
  clientName: string | null;
}

type GridItem = FolderItem | DocumentItem;

const docToItem = (d: AppDocument): DocumentItem => ({
  id: d.id, kind: 'document',
  title: d.clientName ? `${d.templateName} — ${d.clientName}` : d.templateName,
  docType: d.docType, templateName: d.templateName, status: d.status,
  updatedAt: d.updatedAt, createdAt: d.createdAt, docNumber: d.docNumber, clientName: d.clientName,
});

const folderToItem = (f: Folder, count: number): FolderItem => ({
  id: f.id, kind: 'folder', name: f.name, itemCount: count,
  updatedAt: f.updatedAt, createdAt: f.createdAt,
});

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const formatDate = (iso: string): string => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

const toActionable = (item: GridItem): ActionableItem => ({
  id: item.id, kind: item.kind,
  name: item.kind === 'folder' ? item.name : item.title,
  updatedAt: item.updatedAt, createdAt: item.createdAt,
});

const itemKeyFn = (item: GridItem) => `${item.kind}-${item.id}`;

// ── Highlighted text ────────────────────────

const HighlightedText = ({ text, query, textStyle }: { text: string; query: string; textStyle: object }) => {
  if (!query.trim()) return <Text style={textStyle} numberOfLines={1}>{text}</Text>;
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
    <Text style={textStyle} numberOfLines={1}>
      {parts.map((p, i) => p.hl ? <Text key={i} style={srch.highlight}>{p.text}</Text> : <Text key={i}>{p.text}</Text>)}
    </Text>
  );
};

// ── Checkbox ──────────────────────────────────

const SelectionCheckbox = ({ selected }: { selected: boolean }) => (
  <View style={[selStyle.checkboxOuter, selected && selStyle.checkboxOuterSelected]}>
    <View style={[selStyle.checkbox, selected && selStyle.checkboxSelected]}>
      {selected && <Ionicons name="checkmark" size={15} color={colors.SURFACE} />}
    </View>
  </View>
);

// ── Grid Tiles ──────────────────────────────

const FolderTile = ({ item, onPress, onLongPress, selectionMode, selected }: {
  item: FolderItem; onPress: () => void; onLongPress: () => void; selectionMode: boolean; selected: boolean;
}) => (
  <TouchableOpacity style={[t.container, selectionMode && selected && selStyle.tileSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
    <View style={t.folderIcon}>
      <Ionicons name="folder" size={56} color={colors.PRIMARY} />
      {selectionMode && <View style={selStyle.tileCheckPos}><SelectionCheckbox selected={selected} /></View>}
    </View>
    <Text style={t.name} numberOfLines={2}>{item.name}</Text>
    <Text style={t.meta}>{item.itemCount} {item.itemCount === 1 ? 'item' : 'items'}</Text>
  </TouchableOpacity>
);

const DocumentTile = ({ item, onPress, onLongPress, selectionMode, selected }: {
  item: DocumentItem; onPress: () => void; onLongPress: () => void; selectionMode: boolean; selected: boolean;
}) => {
  const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
  const c = STATUS_COLORS[item.status];
  return (
    <TouchableOpacity style={[t.container, selectionMode && selected && selStyle.tileSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
      <View style={[t.docIcon, { backgroundColor: c + '15' }]}>
        <Ionicons name={iconName} size={32} color={c} />
        <View style={[t.statusDot, { backgroundColor: c }]} />
        {selectionMode && <View style={selStyle.tileCheckPos}><SelectionCheckbox selected={selected} /></View>}
      </View>
      <Text style={t.name} numberOfLines={2}>{item.title}</Text>
      <Text style={t.meta}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}</Text>
    </TouchableOpacity>
  );
};

// ── List Rows ───────────────────────────────

const FolderListRow = ({ item, onPress, onLongPress, selectionMode, selected }: {
  item: FolderItem; onPress: () => void; onLongPress: () => void; selectionMode: boolean; selected: boolean;
}) => (
  <TouchableOpacity style={[lr.row, selectionMode && selected && selStyle.listRowSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
    {selectionMode && <View style={selStyle.listCheckPos}><SelectionCheckbox selected={selected} /></View>}
    <View style={lr.iconBox}><Ionicons name="folder" size={28} color={colors.PRIMARY} /></View>
    <View style={lr.textCol}>
      <Text style={lr.name} numberOfLines={1}>{item.name}</Text>
      <Text style={lr.meta}>{item.itemCount} {item.itemCount === 1 ? 'item' : 'items'}  |  {formatDate(item.updatedAt)}</Text>
    </View>
    <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
  </TouchableOpacity>
);

const DocumentListRow = ({ item, onPress, onLongPress, selectionMode, selected }: {
  item: DocumentItem; onPress: () => void; onLongPress: () => void; selectionMode: boolean; selected: boolean;
}) => {
  const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
  const c = STATUS_COLORS[item.status];
  return (
    <TouchableOpacity style={[lr.row, selectionMode && selected && selStyle.listRowSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
      {selectionMode && <View style={selStyle.listCheckPos}><SelectionCheckbox selected={selected} /></View>}
      <View style={[lr.iconBox, { backgroundColor: c + '15' }]}>
        <Ionicons name={iconName} size={24} color={c} />
      </View>
      <View style={lr.textCol}>
        <Text style={lr.name} numberOfLines={1}>{item.title}</Text>
        <Text style={lr.meta}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}  |  {formatDate(item.updatedAt)}</Text>
      </View>
    </TouchableOpacity>
  );
};

// ── Main Screen ─────────────────────────────

const FolderViewScreen = () => {
  const navigation = useNavigation() as any;
  const route = useRoute<RouteProp<DocumentsStackParamList, 'FolderView'>>();
  const { folderId, folderName } = route.params;
  const insets = useSafeAreaInsets();
  const { tenantId } = useTenantContext();
  const searchInputRef = useRef<TextInput>(null);

  const [displayName, setDisplayName] = useState(folderName);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('name');

  const { folder: currentFolder } = useFolder(folderId);
  const { documents: rawDocs, refresh: refreshDocs } = useDocuments(folderId);
  const { folders: rawFolders, refresh: refreshFolders } = useFolders(folderId);

  const { create: createFolder } = useCreateFolder();
  const { rename: renameFolderFn } = useRenameFolder();
  const { move: moveFolder } = useMoveFolder();
  const { copy: copyFolderTo } = useCopyFolderTo();
  const { deleteFolder: deleteFolderFn } = useDeleteFolder();
  const { move: moveDocument } = useMoveDocument();
  const { duplicate: duplicateDocument } = useDuplicateDocument();
  const { rename: renameDocumentFn } = useRenameDocument();
  const { deleteDoc } = useDeleteDocument();

  const [createSheetVisible, setCreateSheetVisible] = useState(false);
  const [newFolderVisible, setNewFolderVisible] = useState(false);

  // ── Child item action state ─────────────
  const [actionItem, setActionItem] = useState<GridItem | null>(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [folderPickerMode, setFolderPickerMode] = useState<'copy' | 'move' | null>(null);
  const [detailsFolderInfo, setDetailsFolderInfo] = useState<{ folderCount: number; documentCount: number } | undefined>(undefined);

  // ── Current folder action state ─────────
  const [currentFolderAction, setCurrentFolderAction] = useState(false);
  const [showCurrentDetails, setShowCurrentDetails] = useState(false);
  const [showCurrentRename, setShowCurrentRename] = useState(false);
  const [showCurrentDelete, setShowCurrentDelete] = useState(false);
  const [currentFolderPickerMode, setCurrentFolderPickerMode] = useState<'copy' | 'move' | null>(null);
  const [currentDetailsFolderInfo, setCurrentDetailsFolderInfo] = useState<{ folderCount: number; documentCount: number } | undefined>(undefined);

  // ── Multi-select state ──────────────────
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchFolderPickerMode, setBatchFolderPickerMode] = useState<'copy' | 'move' | null>(null);
  const [batchDeleteVisible, setBatchDeleteVisible] = useState(false);

  const refreshAll = useCallback(() => { refreshDocs(); refreshFolders(); }, [refreshDocs, refreshFolders]);

  const clearAction = useCallback(() => {
    setActionItem(null);
    setShowActionSheet(false);
    setShowDetails(false);
    setShowRename(false);
    setShowDelete(false);
    setFolderPickerMode(null);
    setDetailsFolderInfo(undefined);
  }, []);

  const enterSelectionMode = useCallback((initialKey?: string) => {
    setSelectionMode(true);
    setSelectedIds(initialKey ? new Set([initialKey]) : new Set());
    navigation.getParent()?.setOptions({ tabBarStyle: { display: 'none' } });
  }, [navigation]);

  const exitSelectionMode = useCallback(() => {
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.getParent()?.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const toggleSelection = useCallback((key: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  // ── Item interactions ───────────────────
  const handleItemPress = useCallback((item: GridItem) => {
    if (selectionMode) {
      toggleSelection(itemKeyFn(item));
      return;
    }
    if (item.kind === 'folder') {
      navigation.push('FolderView', { folderId: item.id, folderName: item.name });
    } else {
      navigation.navigate('DocumentInfo', { documentId: item.id });
    }
  }, [navigation, selectionMode, toggleSelection]);

  const handleItemLongPress = useCallback((item: GridItem) => {
    if (selectionMode) {
      toggleSelection(itemKeyFn(item));
      return;
    }
    setActionItem(item);
    setShowActionSheet(true);
  }, [selectionMode, toggleSelection]);

  // ── Child action sheet dispatch ─────────
  const handleAction = useCallback(async (action: string) => {
    setShowActionSheet(false);
    switch (action) {
      case 'copy':
        setFolderPickerMode('copy');
        break;
      case 'move':
        setFolderPickerMode('move');
        break;
      case 'rename':
        setShowRename(true);
        break;
      case 'delete':
        setShowDelete(true);
        break;
      case 'details':
        if (actionItem?.kind === 'folder') {
          try {
            const info = await getFolderItemCounts(tenantId, actionItem.id);
            setDetailsFolderInfo(info);
          } catch { setDetailsFolderInfo({ folderCount: 0, documentCount: 0 }); }
        } else {
          setDetailsFolderInfo(undefined);
        }
        setShowDetails(true);
        break;
      case 'select':
        enterSelectionMode(itemKeyFn(actionItem!));
        setActionItem(null);
        break;
    }
  }, [actionItem, tenantId]);

  // ── Child action handlers ───────────────
  const handleRenameSubmit = useCallback(async (newName: string) => {
    if (!actionItem) return;
    if (actionItem.kind === 'folder') await renameFolderFn(actionItem.id, newName);
    else await renameDocumentFn(actionItem.id, newName);
    clearAction();
    refreshAll();
  }, [actionItem, renameFolderFn, renameDocumentFn, clearAction, refreshAll]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!actionItem) return;
    if (actionItem.kind === 'folder') await deleteFolderFn(actionItem.id);
    else await deleteDoc(actionItem.id);
    clearAction();
    refreshAll();
  }, [actionItem, deleteFolderFn, deleteDoc, clearAction, refreshAll]);

  const handleFolderPickerSelect = useCallback(async (targetFolderId: string | null) => {
    if (!actionItem) return;
    if (folderPickerMode === 'copy') {
      if (actionItem.kind === 'folder') await copyFolderTo(actionItem.id, targetFolderId);
      else await duplicateDocument(actionItem.id, targetFolderId);
    } else {
      if (actionItem.kind === 'folder') await moveFolder(actionItem.id, targetFolderId);
      else await moveDocument(actionItem.id, targetFolderId);
    }
    clearAction();
    refreshAll();
  }, [actionItem, folderPickerMode, copyFolderTo, duplicateDocument, moveFolder, moveDocument, clearAction, refreshAll]);

  // ── Current folder action handlers ──────

  const currentFolderActionable: ActionableItem | null = useMemo(() => {
    if (!currentFolder) return null;
    return { id: currentFolder.id, kind: 'folder', name: displayName, updatedAt: currentFolder.updatedAt, createdAt: currentFolder.createdAt };
  }, [currentFolder, displayName]);

  const handleCurrentAction = useCallback(async (action: string) => {
    setCurrentFolderAction(false);
    switch (action) {
      case 'copy':
        setCurrentFolderPickerMode('copy');
        break;
      case 'move':
        setCurrentFolderPickerMode('move');
        break;
      case 'rename':
        setShowCurrentRename(true);
        break;
      case 'delete':
        setShowCurrentDelete(true);
        break;
      case 'details':
        try {
          const info = await getFolderItemCounts(tenantId, folderId);
          setCurrentDetailsFolderInfo(info);
        } catch { setCurrentDetailsFolderInfo({ folderCount: 0, documentCount: 0 }); }
        setShowCurrentDetails(true);
        break;
    }
  }, [tenantId, folderId]);

  const handleCurrentRenameSubmit = useCallback(async (newName: string) => {
    await renameFolderFn(folderId, newName);
    setDisplayName(newName);
  }, [folderId, renameFolderFn]);

  const handleCurrentDeleteConfirm = useCallback(async () => {
    await deleteFolderFn(folderId);
    navigation.goBack();
  }, [folderId, deleteFolderFn, navigation]);

  const handleCurrentPickerSelect = useCallback(async (targetFolderId: string | null) => {
    if (currentFolderPickerMode === 'copy') {
      await copyFolderTo(folderId, targetFolderId);
    } else {
      await moveFolder(folderId, targetFolderId);
      navigation.goBack();
    }
    setCurrentFolderPickerMode(null);
  }, [currentFolderPickerMode, folderId, copyFolderTo, moveFolder, navigation]);

  // ── Multi-select action handlers ────────

  const folderItems = useMemo(() => rawFolders.map((f) => folderToItem(f, 0)), [rawFolders]);
  const docItems = useMemo(() => rawDocs.map(docToItem), [rawDocs]);

  const allItemsMemo = useMemo((): GridItem[] => {
    const sortFn = (a: GridItem, b: GridItem): number => {
      if (sortBy === 'name') {
        const na = a.kind === 'folder' ? a.name : a.title;
        const nb = b.kind === 'folder' ? b.name : b.title;
        return na.localeCompare(nb);
      }
      const key = sortBy === 'updated' ? 'updatedAt' : 'createdAt';
      return new Date(b[key]).getTime() - new Date(a[key]).getTime();
    };
    return [...[...folderItems].sort(sortFn), ...[...docItems].sort(sortFn)];
  }, [sortBy, folderItems, docItems]);

  const selectedItems = useMemo((): GridItem[] => {
    if (!selectionMode || selectedIds.size === 0) return [];
    return allItemsMemo.filter((item) => selectedIds.has(itemKeyFn(item)));
  }, [selectionMode, selectedIds, allItemsMemo]);

  const handleBatchDelete = useCallback(async () => {
    for (const item of selectedItems) {
      if (item.kind === 'folder') await deleteFolderFn(item.id);
      else await deleteDoc(item.id);
    }
    exitSelectionMode();
    setBatchDeleteVisible(false);
    refreshAll();
  }, [selectedItems, deleteFolderFn, deleteDoc, exitSelectionMode, refreshAll]);

  const handleBatchFolderPickerSelect = useCallback(async (targetFolderId: string | null) => {
    for (const item of selectedItems) {
      if (batchFolderPickerMode === 'copy') {
        if (item.kind === 'folder') await copyFolderTo(item.id, targetFolderId);
        else await duplicateDocument(item.id, targetFolderId);
      } else {
        if (item.kind === 'folder') await moveFolder(item.id, targetFolderId);
        else await moveDocument(item.id, targetFolderId);
      }
    }
    exitSelectionMode();
    setBatchFolderPickerMode(null);
    refreshAll();
  }, [selectedItems, batchFolderPickerMode, copyFolderTo, duplicateDocument, moveFolder, moveDocument, exitSelectionMode, refreshAll]);

  const handleSelectAll = useCallback(() => {
    setSelectedIds(new Set(allItemsMemo.map(itemKeyFn)));
  }, [allItemsMemo]);

  // ── Shared ──────────────────────────────

  const handleCreateFolder = useCallback(async (name: string) => {
    await createFolder(name, '#64748B', folderId);
    refreshFolders();
  }, [createFolder, folderId, refreshFolders]);

  const cycleSortOption = useCallback(() => {
    setSortBy((prev) => {
      const opts: SortOption[] = ['name', 'updated', 'created'];
      return opts[(opts.indexOf(prev) + 1) % opts.length];
    });
  }, []);

  const openSearch = useCallback(() => { setSearchQuery(''); setSearchVisible(true); }, []);
  const closeSearch = useCallback(() => { setSearchVisible(false); setSearchQuery(''); }, []);

  const searchResults = useMemo((): GridItem[] => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return allItemsMemo.filter((item) => {
      const name = item.kind === 'folder' ? item.name : item.title;
      return name.toLowerCase().includes(q);
    });
  }, [searchQuery, allItemsMemo]);

  const totalCount = allItemsMemo.length;

  // ── Rendering ────────────────────────────

  const renderGridItem = useCallback(
    ({ item, index }: { item: GridItem; index: number }) => {
      const isLastInRow = (index + 1) % NUM_COLUMNS === 0;
      const wrapStyle = { marginRight: isLastInRow ? 0 : GRID_GAP };
      const selected = selectedIds.has(itemKeyFn(item));
      if (item.kind === 'folder') {
        return (
          <View style={wrapStyle}>
            <FolderTile item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} selectionMode={selectionMode} selected={selected} />
          </View>
        );
      }
      return (
        <View style={wrapStyle}>
          <DocumentTile item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} selectionMode={selectionMode} selected={selected} />
        </View>
      );
    },
    [handleItemPress, handleItemLongPress, selectionMode, selectedIds],
  );

  const renderListItem = useCallback(
    ({ item }: { item: GridItem }) => {
      const selected = selectedIds.has(itemKeyFn(item));
      if (item.kind === 'folder') {
        return <FolderListRow item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} selectionMode={selectionMode} selected={selected} />;
      }
      return <DocumentListRow item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} selectionMode={selectionMode} selected={selected} />;
    },
    [handleItemPress, handleItemLongPress, selectionMode, selectedIds],
  );

  const keyExtractor = useCallback((item: GridItem) => itemKeyFn(item), []);

  const ListHeader = useMemo(() => (
    <View>
      <View style={s.breadcrumbRow}>
        <TouchableOpacity onPress={() => navigation.navigate('DocumentsList')} activeOpacity={0.6}>
          <Text style={s.breadcrumbLink}>All files</Text>
        </TouchableOpacity>
        <Ionicons name="play" size={8} color={colors.INK_3} style={{ marginHorizontal: 6 }} />
        <Text style={s.breadcrumbCurrent} numberOfLines={1}>{displayName}</Text>
      </View>
      <View style={s.infoRow}>
        <Text style={s.itemCount}>{totalCount} {totalCount === 1 ? 'item' : 'items'} in total</Text>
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
    </View>
  ), [totalCount, sortBy, viewMode, displayName, cycleSortOption, navigation]);

  const EmptyComponent = useMemo(() => (
    <View style={s.emptyContainer}>
      <Ionicons name="folder-open-outline" size={56} color={colors.INK_3} />
      <Text style={s.emptyTitle}>Folder is empty</Text>
      <Text style={s.emptySubtitle}>Tap + to add a document or subfolder</Text>
    </View>
  ), []);

  const renderSearchResult = useCallback(
    ({ item }: { item: GridItem }) => {
      if (item.kind === 'folder') {
        return (
          <TouchableOpacity style={srch.row} onPress={() => { closeSearch(); handleItemPress(item); }} activeOpacity={0.7}>
            <View style={srch.iconBox}><Ionicons name="folder" size={28} color={colors.PRIMARY} /></View>
            <View style={srch.textCol}>
              <HighlightedText text={item.name} query={searchQuery} textStyle={srch.resultName} />
              <Text style={srch.resultMeta}>{item.itemCount} {item.itemCount === 1 ? 'item' : 'items'}  |  {formatDate(item.updatedAt)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
          </TouchableOpacity>
        );
      }
      const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
      const sc = STATUS_COLORS[item.status];
      return (
        <TouchableOpacity style={srch.row} onPress={() => { closeSearch(); handleItemPress(item); }} activeOpacity={0.7}>
          <View style={[srch.iconBox, { backgroundColor: sc + '15' }]}>
            <Ionicons name={iconName} size={24} color={sc} />
          </View>
          <View style={srch.textCol}>
            <HighlightedText text={item.title} query={searchQuery} textStyle={srch.resultName} />
            <Text style={srch.resultMeta}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}  |  {formatDate(item.updatedAt)}</Text>
          </View>
        </TouchableOpacity>
      );
    },
    [searchQuery, closeSearch, handleItemPress],
  );

  // ── Full-screen search ────────────────────

  if (searchVisible) {
    return (
      <SafeAreaView style={s.safeArea} edges={['top']}>
        <View style={srch.topBar}>
          <View style={srch.inputRow}>
            <Ionicons name="search" size={20} color={colors.INK_3} />
            <TextInput
              ref={searchInputRef}
              style={srch.input}
              placeholder="Search in folder..."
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
          <TouchableOpacity onPress={closeSearch} activeOpacity={0.6} style={{ paddingLeft: 12 }}>
            <Text style={srch.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
        {searchQuery.trim().length > 0 && (
          <View style={srch.countRow}>
            <Text style={s.itemCount}>{searchResults.length} {searchResults.length === 1 ? 'item' : 'items'} in total</Text>
          </View>
        )}
        {searchQuery.trim().length > 0 ? (
          <FlatList
            data={searchResults}
            renderItem={renderSearchResult}
            keyExtractor={(item) => `search-${item.kind}-${item.id}`}
            contentContainerStyle={srch.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={s.emptyContainer}>
                <Ionicons name="search-outline" size={48} color={colors.INK_3} />
                <Text style={s.emptyTitle}>No results</Text>
                <Text style={s.emptySubtitle}>Try a different search term</Text>
              </View>
            }
          />
        ) : (
          <View style={s.emptyContainer}>
            <Ionicons name="search-outline" size={48} color={colors.INK_3} />
            <Text style={s.emptySubtitle}>Type to search in this folder</Text>
          </View>
        )}
      </SafeAreaView>
    );
  }

  // ── Main view ────────────────────────────

  const actionableItem = actionItem ? toActionable(actionItem) : null;
  const excludeIds = actionItem?.kind === 'folder' ? [actionItem.id] : undefined;
  const batchExcludeIds = selectionMode
    ? allItemsMemo.filter((i) => i.kind === 'folder' && selectedIds.has(itemKeyFn(i))).map((i) => i.id)
    : undefined;

  return (
    <SafeAreaView style={s.safeArea} edges={['top', 'bottom']}>
      {/* Top bar — switches between normal and selection mode */}
      {selectionMode ? (
        <View style={s.selectionBar}>
          <TouchableOpacity onPress={exitSelectionMode} activeOpacity={0.6} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={s.selectionAction}>Cancel</Text>
          </TouchableOpacity>
          <Text style={s.selectionCount}>{selectedIds.size} selected</Text>
          <TouchableOpacity onPress={handleSelectAll} activeOpacity={0.6} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={s.selectionAction}>Select all</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={s.topBar}>
          <View style={s.topBarLeft}>
            <TouchableOpacity style={s.topBarBtn} onPress={() => navigation.goBack()} activeOpacity={0.6}>
              <Ionicons name="arrow-back" size={24} color={colors.INK} />
            </TouchableOpacity>
            <Text style={s.topBarTitle} numberOfLines={1}>{displayName}</Text>
          </View>
          <View style={s.topBarActions}>
            <TouchableOpacity style={s.topBarBtn} onPress={() => setCreateSheetVisible(true)} activeOpacity={0.6}>
              <Ionicons name="add" size={26} color={colors.INK} />
            </TouchableOpacity>
            <TouchableOpacity style={s.topBarBtn} onPress={openSearch} activeOpacity={0.6}>
              <Ionicons name="search" size={22} color={colors.INK} />
            </TouchableOpacity>
            <TouchableOpacity style={s.topBarBtn} onPress={() => setCurrentFolderAction(true)} activeOpacity={0.6}>
              <Ionicons name="ellipsis-vertical" size={20} color={colors.INK} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <FlatList
        key={viewMode}
        data={allItemsMemo}
        renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
        keyExtractor={keyExtractor}
        numColumns={viewMode === 'grid' ? NUM_COLUMNS : 1}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={EmptyComponent}
        contentContainerStyle={viewMode === 'grid' ? s.gridContent : s.listContentStyle}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />

      {/* Bottom action bar — replaces tab bar in selection mode */}
      {selectionMode && (
        <MultiSelectBar
          count={selectedIds.size}
          onCopy={() => setBatchFolderPickerMode('copy')}
          onMove={() => setBatchFolderPickerMode('move')}
          onDelete={() => setBatchDeleteVisible(true)}
        />
      )}

      {/* Create sheet */}
      <Modal visible={createSheetVisible} transparent animationType="slide" onRequestClose={() => setCreateSheetVisible(false)}>
        <View style={sh.root}>
          <Pressable style={sh.overlay} onPress={() => setCreateSheetVisible(false)} />
          <View style={[sh.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
            <View style={sh.grabber} />
            <Text style={sh.title}>Create new</Text>
            <TouchableOpacity style={sh.row} activeOpacity={0.7} onPress={() => { setCreateSheetVisible(false); navigation.navigate('DocumentWizard', { folderId }); }}>
              <View style={sh.iconBox}><Ionicons name="document-text-outline" size={22} color={colors.PRIMARY} /></View>
              <Text style={sh.rowLabel}>New Document</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
            </TouchableOpacity>
            <TouchableOpacity style={sh.row} activeOpacity={0.7} onPress={() => { setCreateSheetVisible(false); setNewFolderVisible(true); }}>
              <View style={sh.iconBox}><Ionicons name="folder-outline" size={22} color={colors.PRIMARY} /></View>
              <Text style={sh.rowLabel}>New Folder</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <NewFolderDialog visible={newFolderVisible} onClose={() => setNewFolderVisible(false)} onCreate={handleCreateFolder} />

      {/* ── Child item modals ─────────────── */}
      <ItemActionSheet
        visible={showActionSheet}
        item={actionableItem}
        onDismiss={clearAction}
        onAction={handleAction}
      />
      <DetailsSheet
        visible={showDetails}
        item={actionableItem}
        folderInfo={detailsFolderInfo}
        documentStatus={actionItem?.kind === 'document' ? (actionItem.status.charAt(0).toUpperCase() + actionItem.status.slice(1)) : undefined}
        onClose={() => { setShowDetails(false); setActionItem(null); }}
      />
      <RenameDialog
        visible={showRename}
        currentName={actionableItem?.name ?? ''}
        itemKind={actionableItem?.kind ?? 'folder'}
        onClose={() => { setShowRename(false); setActionItem(null); }}
        onRename={handleRenameSubmit}
      />
      <DeleteConfirmDialog
        visible={showDelete}
        onClose={() => { setShowDelete(false); setActionItem(null); }}
        onDelete={handleDeleteConfirm}
      />
      <FolderPickerModal
        visible={!!folderPickerMode}
        mode={folderPickerMode ?? 'copy'}
        excludeFolderIds={excludeIds}
        onClose={() => { setFolderPickerMode(null); setActionItem(null); }}
        onSelect={handleFolderPickerSelect}
      />

      {/* ── Current folder modals ─────────── */}
      <ItemActionSheet
        visible={currentFolderAction}
        item={currentFolderActionable}
        onDismiss={() => setCurrentFolderAction(false)}
        onAction={handleCurrentAction}
      />
      <DetailsSheet
        visible={showCurrentDetails}
        item={currentFolderActionable}
        folderInfo={currentDetailsFolderInfo}
        onClose={() => { setShowCurrentDetails(false); setCurrentFolderAction(false); }}
      />
      <RenameDialog
        visible={showCurrentRename}
        currentName={displayName}
        itemKind="folder"
        onClose={() => { setShowCurrentRename(false); setCurrentFolderAction(false); }}
        onRename={handleCurrentRenameSubmit}
      />
      <DeleteConfirmDialog
        visible={showCurrentDelete}
        onClose={() => { setShowCurrentDelete(false); setCurrentFolderAction(false); }}
        onDelete={handleCurrentDeleteConfirm}
      />
      <FolderPickerModal
        visible={!!currentFolderPickerMode}
        mode={currentFolderPickerMode ?? 'copy'}
        excludeFolderIds={[folderId]}
        onClose={() => { setCurrentFolderPickerMode(null); setCurrentFolderAction(false); }}
        onSelect={handleCurrentPickerSelect}
      />

      {/* ── Batch action modals ───────────── */}
      <DeleteConfirmDialog
        visible={batchDeleteVisible}
        itemCount={selectedIds.size}
        onClose={() => setBatchDeleteVisible(false)}
        onDelete={handleBatchDelete}
      />
      <FolderPickerModal
        visible={!!batchFolderPickerMode}
        mode={batchFolderPickerMode ?? 'copy'}
        excludeFolderIds={batchExcludeIds && batchExcludeIds.length > 0 ? batchExcludeIds : undefined}
        onClose={() => setBatchFolderPickerMode(null)}
        onSelect={handleBatchFolderPickerSelect}
      />
    </SafeAreaView>
  );
};

export default FolderViewScreen;

// ── Checkbox styles ────────────────────────

const selStyle = StyleSheet.create({
  checkboxOuter: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxOuterSelected: {
    backgroundColor: 'transparent',
  },
  checkbox: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: colors.BORDER,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.SURFACE,
  },
  checkboxSelected: {
    backgroundColor: colors.PRIMARY,
    borderColor: colors.PRIMARY,
  },
  tileCheckPos: { position: 'absolute', bottom: -6, right: -6, zIndex: 10 },
  tileSelected: {
    backgroundColor: colors.PRIMARY + '08',
    borderRadius: 12,
  },
  listCheckPos: { marginRight: 12 },
  listRowSelected: {
    backgroundColor: colors.PRIMARY + '08',
  },
});

// ── Grid tile styles ────────────────────────

const t = StyleSheet.create({
  container: { width: ITEM_WIDTH, alignItems: 'center', marginBottom: 20 },
  folderIcon: {
    width: ITEM_WIDTH - 16, height: 80, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.PRIMARY + '10', borderRadius: 12, marginBottom: 8,
  },
  docIcon: {
    width: ITEM_WIDTH - 16, height: 80, alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, marginBottom: 8,
  },
  statusDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4 },
  name: { fontSize: 12, fontWeight: '600', color: colors.INK, textAlign: 'center', lineHeight: 16 },
  meta: { fontSize: 11, color: colors.INK_3, textAlign: 'center', marginTop: 2 },
});

// ── List row styles ─────────────────────────

const lr = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.BORDER,
  },
  iconBox: {
    width: 48, height: 48, borderRadius: 10,
    backgroundColor: colors.PRIMARY + '15',
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  textCol: { flex: 1, marginRight: 8 },
  name: { fontSize: 15, fontWeight: '600', color: colors.INK },
  meta: { fontSize: 12, color: colors.INK_3, marginTop: 3 },
});

// ── Search styles ───────────────────────────

const srch = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SCREEN_PADDING, height: 52 },
  inputRow: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.SURFACE, borderWidth: 1, borderColor: colors.BORDER,
    borderRadius: radii.PILL, paddingHorizontal: 14, height: 42, gap: 8,
  },
  input: { flex: 1, fontSize: 15, color: colors.INK, paddingVertical: 0, ...Platform.select({ android: { paddingVertical: 0 } }) },
  cancelText: { fontSize: 15, fontWeight: '600', color: colors.PRIMARY },
  countRow: { paddingHorizontal: SCREEN_PADDING, paddingVertical: 8 },
  listContent: { flexGrow: 1, paddingBottom: 32 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.BORDER,
  },
  iconBox: {
    width: 48, height: 48, borderRadius: 10,
    backgroundColor: colors.PRIMARY + '15',
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  textCol: { flex: 1, marginRight: 8 },
  resultName: { fontSize: 15, fontWeight: '600', color: colors.INK },
  highlight: { color: colors.PRIMARY },
  resultMeta: { fontSize: 12, color: colors.INK_3, marginTop: 3 },
});

// ── Layout styles ───────────────────────────

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.BG },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SCREEN_PADDING },
  topBarLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  topBarTitle: { fontSize: 20, fontWeight: '700', color: colors.INK, flex: 1 },
  topBarActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  topBarBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  selectionBar: {
    height: 56, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: SCREEN_PADDING,
  },
  selectionAction: { fontSize: 16, fontWeight: '600', color: colors.PRIMARY },
  selectionCount: { fontSize: 17, fontWeight: '700', color: colors.INK },
  breadcrumbRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SCREEN_PADDING, marginBottom: 8 },
  breadcrumbLink: { fontSize: 13, fontWeight: '600', color: colors.INK_3 },
  breadcrumbCurrent: { fontSize: 13, fontWeight: '600', color: colors.PRIMARY, flexShrink: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SCREEN_PADDING, marginBottom: 16 },
  itemCount: { fontSize: 13, color: colors.INK_3, fontWeight: '500' },
  infoRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  viewToggle: { padding: 4 },
  sortButton: { flexDirection: 'row', alignItems: 'center' },
  sortLabel: { fontSize: 13, fontWeight: '600', color: colors.INK_2 },
  gridContent: { flexGrow: 1, paddingHorizontal: SCREEN_PADDING, paddingBottom: 120 },
  listContentStyle: { flexGrow: 1, paddingBottom: 120 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.INK, marginTop: 16 },
  emptySubtitle: { fontSize: 13, color: colors.INK_3, textAlign: 'center', marginTop: 6 },
});

// ── Bottom sheet styles ─────────────────────

const sh = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  panel: {
    backgroundColor: colors.SURFACE, borderTopLeftRadius: radii.SHEET, borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.SCREEN_GUTTER, paddingTop: spacing.MD, ...shadows.SHEET,
  },
  grabber: { width: 40, height: 4, borderRadius: radii.PILL, backgroundColor: colors.SURFACE_2, alignSelf: 'center', marginBottom: spacing.BASE },
  title: { fontSize: 20, fontWeight: '600', color: colors.INK, marginBottom: spacing.MD },
  row: { flexDirection: 'row', alignItems: 'center', height: sizes.LIST_ROW_MIN },
  iconBox: {
    width: sizes.ICON_BOX, height: sizes.ICON_BOX, borderRadius: radii.INPUT,
    backgroundColor: colors.PRIMARY + '1A', alignItems: 'center', justifyContent: 'center', marginRight: spacing.BASE,
  },
  rowLabel: { flex: 1, fontSize: 16, fontWeight: '500', color: colors.INK },
});
