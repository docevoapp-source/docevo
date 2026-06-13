import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Dimensions,
  FlatList,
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
import type { DocType, DocumentStatus, Document as AppDocument, Folder } from '../../types';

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

// ── Data types ──────────────────────────────────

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

const itemKey = (item: GridItem) => `${item.kind}-${item.id}`;

// ── Highlighted text ─────────────────────────────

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
      {parts.map((p, i) => p.hl ? <Text key={i} style={srch.highlight}>{p.text}</Text> : <Text key={i}>{p.text}</Text>)}
    </Text>
  );
};

// ── Checkbox ─────────────────────────────────────

const SelectionCheckbox = ({ selected }: { selected: boolean }) => (
  <View style={[sel.checkboxOuter, selected && sel.checkboxOuterSelected]}>
    <View style={[sel.checkbox, selected && sel.checkboxSelected]}>
      {selected && <Ionicons name="checkmark" size={15} color={colors.SURFACE} />}
    </View>
  </View>
);

// ── Grid Tiles ────────────────────────────────────

const FolderTile = ({ item, onPress, onLongPress, onMorePress, selectionMode, selected }: {
  item: FolderItem; onPress: () => void; onLongPress: () => void; onMorePress: () => void; selectionMode: boolean; selected: boolean;
}) => (
  <View style={tile.wrapper}>
    <TouchableOpacity style={[tile.container, selectionMode && selected && sel.tileSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
      <View style={tile.folderIcon}>
        <Ionicons name="folder" size={56} color={colors.PRIMARY} />
        {selectionMode && <View style={sel.tileCheckPos}><SelectionCheckbox selected={selected} /></View>}
      </View>
      <Text style={tile.name} numberOfLines={2}>{item.name}</Text>
      <Text style={tile.meta}>{item.itemCount} {item.itemCount === 1 ? 'item' : 'items'}</Text>
    </TouchableOpacity>
    {!selectionMode && (
      <TouchableOpacity style={tile.moreBtn} onPress={onMorePress} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }} activeOpacity={0.6}>
        <Ionicons name="ellipsis-vertical" size={14} color={colors.INK_3} />
      </TouchableOpacity>
    )}
  </View>
);

const DocumentTile = ({ item, onPress, onLongPress, onMorePress, selectionMode, selected }: {
  item: DocumentItem; onPress: () => void; onLongPress: () => void; onMorePress: () => void; selectionMode: boolean; selected: boolean;
}) => {
  const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
  const c = STATUS_COLORS[item.status];
  return (
    <View style={tile.wrapper}>
      <TouchableOpacity style={[tile.container, selectionMode && selected && sel.tileSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
        <View style={[tile.docIcon, { backgroundColor: c + '15' }]}>
          <Ionicons name={iconName} size={32} color={c} />
          <View style={[tile.statusDot, { backgroundColor: c }]} />
          {selectionMode && <View style={sel.tileCheckPos}><SelectionCheckbox selected={selected} /></View>}
        </View>
        <Text style={tile.name} numberOfLines={2}>{item.title}</Text>
        <Text style={tile.meta}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}</Text>
      </TouchableOpacity>
      {!selectionMode && (
        <TouchableOpacity style={tile.moreBtn} onPress={onMorePress} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }} activeOpacity={0.6}>
          <Ionicons name="ellipsis-vertical" size={14} color={colors.INK_3} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// ── List Rows ──────────────────────────────────────

const FolderListRow = ({ item, onPress, onLongPress, onMorePress, selectionMode, selected }: {
  item: FolderItem; onPress: () => void; onLongPress: () => void; onMorePress: () => void; selectionMode: boolean; selected: boolean;
}) => (
  <TouchableOpacity style={[lr.row, selectionMode && selected && sel.listRowSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
    {selectionMode && <View style={sel.listCheckPos}><SelectionCheckbox selected={selected} /></View>}
    <View style={lr.iconBox}><Ionicons name="folder" size={28} color={colors.PRIMARY} /></View>
    <View style={lr.textCol}>
      <Text style={lr.name} numberOfLines={1}>{item.name}</Text>
      <Text style={lr.meta}>{item.itemCount} {item.itemCount === 1 ? 'item' : 'items'}  |  {formatDate(item.updatedAt)}</Text>
    </View>
    {selectionMode
      ? <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
      : <TouchableOpacity onPress={onMorePress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} activeOpacity={0.6}>
          <Ionicons name="ellipsis-vertical" size={18} color={colors.INK_3} />
        </TouchableOpacity>
    }
  </TouchableOpacity>
);

const DocumentListRow = ({ item, onPress, onLongPress, onMorePress, selectionMode, selected }: {
  item: DocumentItem; onPress: () => void; onLongPress: () => void; onMorePress: () => void; selectionMode: boolean; selected: boolean;
}) => {
  const iconName = DOC_TYPE_ICONS[item.docType] ?? 'document';
  const c = STATUS_COLORS[item.status];
  return (
    <TouchableOpacity style={[lr.row, selectionMode && selected && sel.listRowSelected]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
      {selectionMode && <View style={sel.listCheckPos}><SelectionCheckbox selected={selected} /></View>}
      <View style={[lr.iconBox, { backgroundColor: c + '15' }]}>
        <Ionicons name={iconName} size={24} color={c} />
      </View>
      <View style={lr.textCol}>
        <Text style={lr.name} numberOfLines={1}>{item.title}</Text>
        <Text style={lr.meta}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}  |  {formatDate(item.updatedAt)}</Text>
      </View>
      {!selectionMode && (
        <TouchableOpacity onPress={onMorePress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} activeOpacity={0.6}>
          <Ionicons name="ellipsis-vertical" size={18} color={colors.INK_3} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

// ── Main Screen ───────────────────────────────────

const DocumentsScreen = () => {
  const navigation = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const { tenantId } = useTenantContext();
  const searchInputRef = useRef<TextInput>(null);

  // ── Folder navigation stack (virtual — no screen push) ──
  const [folderStack, setFolderStack] = useState<Array<{ id: string; name: string }>>([]);
  const currentFolderId = folderStack.length > 0 ? folderStack[folderStack.length - 1].id : null;
  const isInFolder = folderStack.length > 0;

  // ── UI state ──────────────────────────────────────
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [createSheetVisible, setCreateSheetVisible] = useState(false);
  const [newFolderVisible, setNewFolderVisible] = useState(false);

  // ── Data hooks ────────────────────────────────────
  const { documents: rawDocs, refresh: refreshDocs } = useDocuments(currentFolderId);
  const { folders: rawFolders, refresh: refreshFolders } = useFolders(currentFolderId);
  const { folder: currentFolder } = useFolder(currentFolderId ?? undefined);

  // ── Action hooks ──────────────────────────────────
  const { create: createFolder } = useCreateFolder();
  const { rename: renameFolderFn } = useRenameFolder();
  const { move: moveFolder } = useMoveFolder();
  const { copy: copyFolderTo } = useCopyFolderTo();
  const { deleteFolder } = useDeleteFolder();
  const { move: moveDocument } = useMoveDocument();
  const { duplicate: duplicateDocument } = useDuplicateDocument();
  const { rename: renameDocumentFn } = useRenameDocument();
  const { deleteDoc } = useDeleteDocument();

  // ── Child item action state ───────────────────────
  const [actionItem, setActionItem] = useState<GridItem | null>(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [folderPickerMode, setFolderPickerMode] = useState<'copy' | 'move' | null>(null);
  const [detailsFolderInfo, setDetailsFolderInfo] = useState<{ folderCount: number; documentCount: number } | undefined>(undefined);

  // ── Current folder action state ───────────────────
  const [currentFolderAction, setCurrentFolderAction] = useState(false);
  const [showCurrentDetails, setShowCurrentDetails] = useState(false);
  const [showCurrentRename, setShowCurrentRename] = useState(false);
  const [showCurrentDelete, setShowCurrentDelete] = useState(false);
  const [currentFolderPickerMode, setCurrentFolderPickerMode] = useState<'copy' | 'move' | null>(null);
  const [currentDetailsFolderInfo, setCurrentDetailsFolderInfo] = useState<{ folderCount: number; documentCount: number } | undefined>(undefined);

  // ── Multi-select state ────────────────────────────
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchFolderPickerMode, setBatchFolderPickerMode] = useState<'copy' | 'move' | null>(null);
  const [batchDeleteVisible, setBatchDeleteVisible] = useState(false);

  // ── Core callbacks ────────────────────────────────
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

  const exitSelectionMode = useCallback(() => {
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const enterSelectionMode = useCallback((initialKey?: string) => {
    setSelectionMode(true);
    setSelectedIds(initialKey ? new Set([initialKey]) : new Set());
    navigation.setOptions({ tabBarStyle: { display: 'none' } });
  }, [navigation]);

  const toggleSelection = useCallback((key: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  // ── Folder navigation ─────────────────────────────
  const resetFolderUIState = useCallback(() => {
    setSearchVisible(false);
    setSearchQuery('');
    if (selectionMode) {
      setSelectionMode(false);
      setSelectedIds(new Set());
      navigation.setOptions({ tabBarStyle: undefined });
    }
  }, [selectionMode, navigation]);

  const enterFolder = useCallback((id: string, name: string) => {
    setFolderStack(prev => [...prev, { id, name }]);
    setSearchVisible(false);
    setSearchQuery('');
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const goBack = useCallback(() => {
    setFolderStack(prev => prev.slice(0, -1));
    setSearchVisible(false);
    setSearchQuery('');
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const goToRoot = useCallback(() => {
    setFolderStack([]);
    setSearchVisible(false);
    setSearchQuery('');
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  const goToIndex = useCallback((index: number) => {
    setFolderStack(prev => prev.slice(0, index + 1));
    setSearchVisible(false);
    setSearchQuery('');
    setSelectionMode(false);
    setSelectedIds(new Set());
    navigation.setOptions({ tabBarStyle: undefined });
  }, [navigation]);

  // ── Android back handler ──────────────────────────
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (searchVisible) {
        setSearchVisible(false);
        setSearchQuery('');
        return true;
      }
      if (selectionMode) {
        setSelectionMode(false);
        setSelectedIds(new Set());
        navigation.setOptions({ tabBarStyle: undefined });
        return true;
      }
      if (isInFolder) {
        setFolderStack(prev => prev.slice(0, -1));
        return true;
      }
      return false;
    });
    return () => handler.remove();
  }, [searchVisible, selectionMode, isInFolder, navigation]);

  // ── Item interactions ─────────────────────────────
  const handleItemPress = useCallback((item: GridItem) => {
    if (selectionMode) {
      toggleSelection(itemKey(item));
      return;
    }
    if (item.kind === 'folder') {
      enterFolder(item.id, item.name);
    } else {
      navigation.navigate('DocumentInfo', { documentId: item.id });
    }
  }, [navigation, selectionMode, toggleSelection, enterFolder]);

  // Long press → directly enter selection mode
  const handleItemLongPress = useCallback((item: GridItem) => {
    if (selectionMode) {
      toggleSelection(itemKey(item));
      return;
    }
    enterSelectionMode(itemKey(item));
  }, [selectionMode, toggleSelection, enterSelectionMode]);

  // "..." button → open action sheet for that item
  const handleItemMorePress = useCallback((item: GridItem) => {
    setActionItem(item);
    setShowActionSheet(true);
  }, []);

  // ── Child action dispatch ─────────────────────────
  const handleAction = useCallback(async (action: string) => {
    setShowActionSheet(false);
    switch (action) {
      case 'copy': setFolderPickerMode('copy'); break;
      case 'move': setFolderPickerMode('move'); break;
      case 'rename': setShowRename(true); break;
      case 'delete': setShowDelete(true); break;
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
    }
  }, [actionItem, tenantId, enterSelectionMode]);

  const handleRenameSubmit = useCallback(async (newName: string) => {
    if (!actionItem) return;
    if (actionItem.kind === 'folder') await renameFolderFn(actionItem.id, newName);
    else await renameDocumentFn(actionItem.id, newName);
    clearAction();
    refreshAll();
  }, [actionItem, renameFolderFn, renameDocumentFn, clearAction, refreshAll]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!actionItem) return;
    if (actionItem.kind === 'folder') await deleteFolder(actionItem.id);
    else await deleteDoc(actionItem.id);
    clearAction();
    refreshAll();
  }, [actionItem, deleteFolder, deleteDoc, clearAction, refreshAll]);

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

  // ── Current folder actions ─────────────────────────
  const currentFolderActionable: ActionableItem | null = useMemo(() => {
    if (!currentFolder || !currentFolderId) return null;
    const name = folderStack[folderStack.length - 1]?.name ?? currentFolder.name;
    return { id: currentFolder.id, kind: 'folder', name, updatedAt: currentFolder.updatedAt, createdAt: currentFolder.createdAt };
  }, [currentFolder, currentFolderId, folderStack]);

  const handleCurrentAction = useCallback(async (action: string) => {
    setCurrentFolderAction(false);
    switch (action) {
      case 'copy': setCurrentFolderPickerMode('copy'); break;
      case 'move': setCurrentFolderPickerMode('move'); break;
      case 'rename': setShowCurrentRename(true); break;
      case 'delete': setShowCurrentDelete(true); break;
      case 'details':
        try {
          const info = await getFolderItemCounts(tenantId, currentFolderId!);
          setCurrentDetailsFolderInfo(info);
        } catch { setCurrentDetailsFolderInfo({ folderCount: 0, documentCount: 0 }); }
        setShowCurrentDetails(true);
        break;
    }
  }, [tenantId, currentFolderId]);

  const handleCurrentRenameSubmit = useCallback(async (newName: string) => {
    if (!currentFolderId) return;
    await renameFolderFn(currentFolderId, newName);
    setFolderStack(prev => prev.map((f, i) => i === prev.length - 1 ? { ...f, name: newName } : f));
    setShowCurrentRename(false);
  }, [currentFolderId, renameFolderFn]);

  const handleCurrentDeleteConfirm = useCallback(async () => {
    if (!currentFolderId) return;
    await deleteFolder(currentFolderId);
    setShowCurrentDelete(false);
    goBack();
    refreshAll();
  }, [currentFolderId, deleteFolder, goBack, refreshAll]);

  const handleCurrentPickerSelect = useCallback(async (targetFolderId: string | null) => {
    if (!currentFolderId) return;
    if (currentFolderPickerMode === 'copy') {
      await copyFolderTo(currentFolderId, targetFolderId);
    } else {
      await moveFolder(currentFolderId, targetFolderId);
      goBack();
    }
    setCurrentFolderPickerMode(null);
    refreshAll();
  }, [currentFolderId, currentFolderPickerMode, copyFolderTo, moveFolder, goBack, refreshAll]);

  // ── Shared ────────────────────────────────────────
  const handleCreateFolder = useCallback(async (name: string) => {
    await createFolder(name, '#64748B', currentFolderId ?? undefined);
    refreshFolders();
  }, [createFolder, currentFolderId, refreshFolders]);

  const cycleSortOption = useCallback(() => {
    setSortBy((prev) => {
      const opts: SortOption[] = ['name', 'updated', 'created'];
      return opts[(opts.indexOf(prev) + 1) % opts.length];
    });
  }, []);

  const openSearch = useCallback(() => { setSearchQuery(''); setSearchVisible(true); }, []);
  const closeSearch = useCallback(() => { setSearchVisible(false); setSearchQuery(''); }, []);

  // ── Data processing ───────────────────────────────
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

  const searchResults = useMemo((): GridItem[] => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return allItemsMemo.filter((item) => {
      const name = item.kind === 'folder' ? item.name : item.title;
      return name.toLowerCase().includes(q);
    });
  }, [searchQuery, allItemsMemo]);

  const totalCount = allItemsMemo.length;

  // ── Multi-select ──────────────────────────────────
  const selectedItems = useMemo((): GridItem[] => {
    if (!selectionMode || selectedIds.size === 0) return [];
    return allItemsMemo.filter((item) => selectedIds.has(itemKey(item)));
  }, [selectionMode, selectedIds, allItemsMemo]);

  const handleBatchDelete = useCallback(async () => {
    for (const item of selectedItems) {
      if (item.kind === 'folder') await deleteFolder(item.id);
      else await deleteDoc(item.id);
    }
    exitSelectionMode();
    setBatchDeleteVisible(false);
    refreshAll();
  }, [selectedItems, deleteFolder, deleteDoc, exitSelectionMode, refreshAll]);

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
    setSelectedIds(new Set(allItemsMemo.map(itemKey)));
  }, [allItemsMemo]);

  // ── Rendering ─────────────────────────────────────

  const renderGridItem = useCallback(
    ({ item, index }: { item: GridItem; index: number }) => {
      const isLastInRow = (index + 1) % NUM_COLUMNS === 0;
      const wrapStyle = { marginRight: isLastInRow ? 0 : GRID_GAP };
      const selected = selectedIds.has(itemKey(item));
      if (item.kind === 'folder') {
        return (
          <View style={wrapStyle}>
            <FolderTile item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} onMorePress={() => handleItemMorePress(item)} selectionMode={selectionMode} selected={selected} />
          </View>
        );
      }
      return (
        <View style={wrapStyle}>
          <DocumentTile item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} onMorePress={() => handleItemMorePress(item)} selectionMode={selectionMode} selected={selected} />
        </View>
      );
    },
    [handleItemPress, handleItemLongPress, handleItemMorePress, selectionMode, selectedIds],
  );

  const renderListItem = useCallback(
    ({ item }: { item: GridItem }) => {
      const selected = selectedIds.has(itemKey(item));
      if (item.kind === 'folder') {
        return <FolderListRow item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} onMorePress={() => handleItemMorePress(item)} selectionMode={selectionMode} selected={selected} />;
      }
      return <DocumentListRow item={item} onPress={() => handleItemPress(item)} onLongPress={() => handleItemLongPress(item)} onMorePress={() => handleItemMorePress(item)} selectionMode={selectionMode} selected={selected} />;
    },
    [handleItemPress, handleItemLongPress, handleItemMorePress, selectionMode, selectedIds],
  );

  const keyExtractor = useCallback((item: GridItem) => itemKey(item), []);

  // ── Breadcrumb (scrollable, full path) ────────────
  const BreadcrumbRow = (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.breadcrumbContent}
      style={s.breadcrumbScroll}
    >
      <TouchableOpacity onPress={goToRoot} activeOpacity={0.6}>
        <Text style={[s.breadcrumbLink, folderStack.length === 0 && s.breadcrumbActive]}>All files</Text>
      </TouchableOpacity>
      {folderStack.map((f, index) => (
        <View key={f.id} style={s.breadcrumbSegment}>
          <Ionicons name="play" size={8} color={colors.INK_3} style={{ marginHorizontal: 6 }} />
          {index < folderStack.length - 1 ? (
            <TouchableOpacity onPress={() => goToIndex(index)} activeOpacity={0.6}>
              <Text style={s.breadcrumbLink}>{f.name}</Text>
            </TouchableOpacity>
          ) : (
            <Text style={s.breadcrumbActive} numberOfLines={1}>{f.name}</Text>
          )}
        </View>
      ))}
    </ScrollView>
  );

  const ListHeader = useMemo(() => (
    <View>
      {BreadcrumbRow}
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
  ), [totalCount, sortBy, viewMode, cycleSortOption, folderStack, goToRoot, goToIndex]);

  const EmptyComponent = useMemo(() => (
    <View style={s.emptyContainer}>
      <Ionicons name={isInFolder ? 'folder-open-outline' : 'folder-open-outline'} size={56} color={colors.INK_3} />
      <Text style={s.emptyTitle}>{isInFolder ? 'Folder is empty' : 'No files found'}</Text>
      <Text style={s.emptySubtitle}>Tap + to {isInFolder ? 'add a document or subfolder' : 'create a document or folder'}</Text>
    </View>
  ), [isInFolder]);

  const renderSearchResult = useCallback(
    ({ item }: { item: GridItem }) => {
      if (item.kind === 'folder') {
        return (
          <TouchableOpacity style={srch.row} onPress={() => { closeSearch(); handleItemPress(item); }} activeOpacity={0.7}>
            <View style={srch.iconBox}><Ionicons name="folder" size={28} color={colors.PRIMARY} /></View>
            <View style={srch.textCol}>
              <HighlightedText text={item.name} query={searchQuery} />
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
            <HighlightedText text={item.title} query={searchQuery} />
            <Text style={srch.resultMeta}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}  |  {formatDate(item.updatedAt)}</Text>
          </View>
        </TouchableOpacity>
      );
    },
    [searchQuery, closeSearch, handleItemPress],
  );

  // ── Full-screen search overlay ─────────────────────
  if (searchVisible) {
    return (
      <SafeAreaView style={s.safeArea} edges={['top']}>
        <View style={srch.topBar}>
          <View style={srch.inputRow}>
            <Ionicons name="search" size={20} color={colors.INK_3} />
            <TextInput
              ref={searchInputRef}
              style={srch.input}
              placeholder={isInFolder ? 'Search in folder...' : 'Search files and folders...'}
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
            <Text style={s.emptySubtitle}>{isInFolder ? 'Type to search in this folder' : 'Type to search files and folders'}</Text>
          </View>
        )}
      </SafeAreaView>
    );
  }

  // ── Main view ──────────────────────────────────────
  const actionableItem = actionItem ? toActionable(actionItem) : null;
  const excludeIds = actionItem?.kind === 'folder' ? [actionItem.id] : undefined;
  const batchExcludeIds = selectionMode
    ? allItemsMemo.filter((i) => i.kind === 'folder' && selectedIds.has(itemKey(i))).map((i) => i.id)
    : undefined;

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      {/* ── Top bar ── */}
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
      ) : isInFolder ? (
        <View style={s.topBar}>
          <TouchableOpacity style={s.topBarBtn} onPress={goBack} activeOpacity={0.6}>
            <Ionicons name="arrow-back" size={24} color={colors.INK} />
          </TouchableOpacity>
          <Text style={s.topBarTitle} numberOfLines={1}>{folderStack[folderStack.length - 1].name}</Text>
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
      ) : (
        <View style={s.topBar}>
          <Text style={s.topBarTitleRoot}>Documents</Text>
          <View style={s.topBarActions}>
            <TouchableOpacity style={s.topBarBtn} onPress={() => setCreateSheetVisible(true)} activeOpacity={0.6}>
              <Ionicons name="add" size={26} color={colors.INK} />
            </TouchableOpacity>
            <TouchableOpacity style={s.topBarBtn} onPress={openSearch} activeOpacity={0.6}>
              <Ionicons name="search" size={22} color={colors.INK} />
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
        contentContainerStyle={viewMode === 'grid' ? s.gridContent : s.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />

      {/* Multi-select action bar */}
      {selectionMode && (
        <MultiSelectBar
          count={selectedIds.size}
          onCopy={() => setBatchFolderPickerMode('copy')}
          onMove={() => setBatchFolderPickerMode('move')}
          onDelete={() => setBatchDeleteVisible(true)}
        />
      )}

      {/* Floating action button */}
      {!selectionMode && (
        <TouchableOpacity
          style={[s.fab, { bottom: 16 }]}
          onPress={() => setCreateSheetVisible(true)}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={30} color={colors.SURFACE} />
        </TouchableOpacity>
      )}

      {/* Create sheet */}
      <Modal visible={createSheetVisible} transparent animationType="slide" onRequestClose={() => setCreateSheetVisible(false)}>
        <View style={sh.root}>
          <Pressable style={sh.overlay} onPress={() => setCreateSheetVisible(false)} />
          <View style={[sh.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
            <View style={sh.grabber} />
            <Text style={sh.title}>Create new</Text>
            <TouchableOpacity style={sh.row} activeOpacity={0.7} onPress={() => { setCreateSheetVisible(false); navigation.navigate('DocumentWizard', currentFolderId ? { folderId: currentFolderId } : undefined); }}>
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

      {/* ── Child item modals ── */}
      <ItemActionSheet visible={showActionSheet} item={actionableItem} onDismiss={clearAction} onAction={handleAction} />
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

      {/* ── Current folder modals (only when inside a folder) ── */}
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
        onClose={() => { setShowCurrentDetails(false); }}
      />
      <RenameDialog
        visible={showCurrentRename}
        currentName={currentFolderActionable?.name ?? ''}
        itemKind="folder"
        onClose={() => setShowCurrentRename(false)}
        onRename={handleCurrentRenameSubmit}
      />
      <DeleteConfirmDialog
        visible={showCurrentDelete}
        onClose={() => setShowCurrentDelete(false)}
        onDelete={handleCurrentDeleteConfirm}
      />
      <FolderPickerModal
        visible={!!currentFolderPickerMode}
        mode={currentFolderPickerMode ?? 'copy'}
        excludeFolderIds={currentFolderId ? [currentFolderId] : undefined}
        onClose={() => setCurrentFolderPickerMode(null)}
        onSelect={handleCurrentPickerSelect}
      />

      {/* ── Batch modals ── */}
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

export default DocumentsScreen;

// ── Checkbox styles ───────────────────────────────

const sel = StyleSheet.create({
  checkboxOuter: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxOuterSelected: { backgroundColor: 'transparent' },
  checkbox: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: colors.BORDER,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.SURFACE,
  },
  checkboxSelected: { backgroundColor: colors.PRIMARY, borderColor: colors.PRIMARY },
  tileCheckPos: { position: 'absolute', bottom: -6, right: -6, zIndex: 10 },
  tileSelected: { backgroundColor: colors.PRIMARY + '08', borderRadius: 12 },
  listCheckPos: { marginRight: 12 },
  listRowSelected: { backgroundColor: colors.PRIMARY + '08' },
});

// ── Grid tile styles ──────────────────────────────

const tile = StyleSheet.create({
  wrapper: { width: ITEM_WIDTH, marginBottom: 20 },
  container: { width: ITEM_WIDTH, alignItems: 'center' },
  moreBtn: {
    position: 'absolute', top: 2, right: 2,
    width: 24, height: 24, alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.7)',
  },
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

// ── List row styles ───────────────────────────────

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

// ── Search styles ─────────────────────────────────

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

// ── Main layout styles ────────────────────────────

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.BG },
  topBar: {
    height: 56, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: SCREEN_PADDING,
  },
  topBarTitleRoot: { fontSize: 20, fontWeight: '700', color: colors.INK, flex: 1 },
  topBarTitle: { fontSize: 18, fontWeight: '700', color: colors.INK, flex: 1, marginLeft: 4 },
  topBarActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  topBarBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  selectionBar: {
    height: 56, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: SCREEN_PADDING,
  },
  selectionAction: { fontSize: 16, fontWeight: '600', color: colors.PRIMARY },
  selectionCount: { fontSize: 17, fontWeight: '700', color: colors.INK },
  // Breadcrumb
  breadcrumbScroll: { paddingHorizontal: SCREEN_PADDING, marginBottom: 8 },
  breadcrumbContent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  breadcrumbSegment: { flexDirection: 'row', alignItems: 'center' },
  breadcrumbLink: { fontSize: 13, fontWeight: '600', color: colors.INK_3 },
  breadcrumbActive: { fontSize: 13, fontWeight: '600', color: colors.PRIMARY },
  // Info row
  infoRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING, marginBottom: 16,
  },
  itemCount: { fontSize: 13, color: colors.INK_3, fontWeight: '500' },
  infoRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  viewToggle: { padding: 4 },
  sortButton: { flexDirection: 'row', alignItems: 'center' },
  sortLabel: { fontSize: 13, fontWeight: '600', color: colors.INK_2 },
  gridContent: { flexGrow: 1, paddingHorizontal: SCREEN_PADDING, paddingBottom: 120 },
  listContent: { flexGrow: 1, paddingBottom: 120 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.INK, marginTop: 16 },
  emptySubtitle: { fontSize: 13, color: colors.INK_3, textAlign: 'center', marginTop: 6 },
  fab: {
    position: 'absolute',
    right: 20,
    width: sizes.CREATE_BUTTON,
    height: sizes.CREATE_BUTTON,
    borderRadius: sizes.CREATE_BUTTON / 2,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
});

// ── Bottom sheet styles ───────────────────────────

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
