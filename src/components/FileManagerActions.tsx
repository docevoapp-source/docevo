import React, { useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radii, sizes, shadows } from '../theme/tokens';
import { getFolders, saveFolder, generateId } from '../services/database';
import { useTenantContext } from '../context/TenantContext';
import type { Folder } from '../types';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

export interface ActionableItem {
  id: string;
  kind: 'folder' | 'document';
  name: string;
  updatedAt: string;
  createdAt: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} ${h}:${m}`;
};

// ── Item Action Sheet ──────────────────────────

interface ActionRow {
  key: string;
  label: string;
  icon: IoniconsName;
  destructive?: boolean;
}

const ITEM_ACTIONS: ActionRow[] = [
  { key: 'copy', label: 'Copy', icon: 'copy-outline' },
  { key: 'details', label: 'Details', icon: 'information-circle-outline' },
  { key: 'rename', label: 'Rename', icon: 'pencil-outline' },
  { key: 'move', label: 'Move', icon: 'arrow-forward-outline' },
  { key: 'delete', label: 'Delete', icon: 'trash-outline', destructive: true },
];

interface ItemActionSheetProps {
  visible: boolean;
  item: ActionableItem | null;
  onDismiss: () => void;
  onAction: (action: string) => void;
}

export const ItemActionSheet = ({
  visible,
  item,
  onDismiss,
  onAction,
}: ItemActionSheetProps) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={as.root}>
        <Pressable style={as.overlay} onPress={onDismiss} />
        <View style={[as.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
          <View style={as.grabber} />
          {item && (
            <View style={as.header}>
              <View style={[as.headerIcon, item.kind === 'folder' && { backgroundColor: colors.PRIMARY + '15' }]}>
                <Ionicons
                  name={item.kind === 'folder' ? 'folder' : 'document-text'}
                  size={20}
                  color={item.kind === 'folder' ? colors.PRIMARY : colors.INK_2}
                />
              </View>
              <Text style={as.headerName} numberOfLines={1}>{item.name}</Text>
            </View>
          )}
          {ITEM_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.key}
              style={as.row}
              activeOpacity={0.7}
              onPress={() => onAction(action.key)}
            >
              <View style={[as.actionIcon, action.destructive && as.actionIconDanger]}>
                <Ionicons name={action.icon} size={20} color={action.destructive ? colors.DANGER : colors.INK_2} />
              </View>
              <Text style={[as.rowLabel, action.destructive && as.rowLabelDanger]}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
};

// ── Details Sheet ──────────────────────────────

interface DetailsSheetProps {
  visible: boolean;
  item: ActionableItem | null;
  folderInfo?: { folderCount: number; documentCount: number };
  documentStatus?: string;
  onClose: () => void;
}

export const DetailsSheet = ({
  visible,
  item,
  folderInfo,
  documentStatus,
  onClose,
}: DetailsSheetProps) => {
  const insets = useSafeAreaInsets();

  if (!item) return null;

  const itemsText = item.kind === 'folder' && folderInfo
    ? `${folderInfo.folderCount} ${folderInfo.folderCount === 1 ? 'folder' : 'folders'}, ${folderInfo.documentCount} ${folderInfo.documentCount === 1 ? 'file' : 'files'}`
    : undefined;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={ds.root}>
        <Pressable style={ds.overlay} onPress={onClose} />
        <View style={[ds.panel, { paddingBottom: Math.max(insets.bottom, spacing.LG) }]}>
          <Text style={ds.title}>Details</Text>
          <View style={ds.field}>
            <Text style={ds.fieldLabel}>Name</Text>
            <Text style={ds.fieldValue}>{item.name}</Text>
          </View>
          <View style={ds.field}>
            <Text style={ds.fieldLabel}>Date modified</Text>
            <Text style={ds.fieldValue}>{formatDateTime(item.updatedAt)}</Text>
          </View>
          {documentStatus && (
            <View style={ds.field}>
              <Text style={ds.fieldLabel}>Status</Text>
              <Text style={ds.fieldValue}>{documentStatus}</Text>
            </View>
          )}
          {itemsText && (
            <View style={ds.field}>
              <Text style={ds.fieldLabel}>Items</Text>
              <Text style={ds.fieldValue}>{itemsText}</Text>
            </View>
          )}
          <TouchableOpacity style={ds.cancelBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={ds.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ── Rename Dialog ──────────────────────────────

const MAX_NAME_LENGTH = 50;

interface RenameDialogProps {
  visible: boolean;
  currentName: string;
  itemKind: 'folder' | 'document';
  onClose: () => void;
  onRename: (newName: string) => void;
}

export const RenameDialog = ({
  visible,
  currentName,
  itemKind,
  onClose,
  onRename,
}: RenameDialogProps) => {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    if (visible) setName(currentName);
  }, [visible, currentName]);

  const handleSubmit = useCallback(() => {
    const trimmed = name.trim();
    if (trimmed.length === 0 || trimmed === currentName) {
      onClose();
      return;
    }
    onRename(trimmed);
    onClose();
  }, [name, currentName, onRename, onClose]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={rn.wrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={rn.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <View style={rn.card}>
            <Text style={rn.title}>Rename {itemKind}</Text>
            <View style={rn.inputRow}>
              <TextInput
                style={rn.input}
                value={name}
                onChangeText={(t) => { if (t.length <= MAX_NAME_LENGTH) setName(t); }}
                autoFocus
                selectTextOnFocus
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                maxLength={MAX_NAME_LENGTH}
              />
              <Text style={rn.charCount}>{name.length}/{MAX_NAME_LENGTH}</Text>
              {name.length > 0 && (
                <TouchableOpacity onPress={() => setName('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close-circle" size={20} color={colors.INK_3} />
                </TouchableOpacity>
              )}
            </View>
            <View style={rn.inputUnderline} />
            <View style={rn.buttonRow}>
              <TouchableOpacity style={rn.btn} onPress={onClose} activeOpacity={0.7}>
                <Text style={rn.btnText}>Cancel</Text>
              </TouchableOpacity>
              <View style={rn.btnDivider} />
              <TouchableOpacity style={rn.btn} onPress={handleSubmit} activeOpacity={0.7}>
                <Text style={rn.btnText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ── Delete Confirm Dialog ──────────────────────

interface DeleteConfirmDialogProps {
  visible: boolean;
  itemCount?: number;
  onClose: () => void;
  onDelete: () => void;
}

export const DeleteConfirmDialog = ({
  visible,
  itemCount = 1,
  onClose,
  onDelete,
}: DeleteConfirmDialogProps) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={dl.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={dl.card}>
        <Text style={dl.title}>Delete {itemCount > 1 ? `${itemCount} items` : 'this item'}?</Text>
        <Text style={dl.body}>
          {itemCount > 1
            ? 'These items will be permanently deleted from this device.'
            : 'This item will be permanently deleted from this device.'}
        </Text>
        <View style={dl.buttonRow}>
          <TouchableOpacity style={dl.btn} onPress={onClose} activeOpacity={0.7}>
            <Text style={dl.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <View style={dl.btnDivider} />
          <TouchableOpacity style={dl.btn} onPress={() => { onDelete(); onClose(); }} activeOpacity={0.7}>
            <Text style={dl.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

// ── Folder Picker Modal ────────────────────────

interface FolderPickerModalProps {
  visible: boolean;
  mode: 'copy' | 'move';
  excludeFolderIds?: string[];
  onClose: () => void;
  onSelect: (folderId: string | null) => void;
}

interface BreadcrumbEntry {
  id: string | null;
  name: string;
}

export const FolderPickerModal = ({
  visible,
  mode,
  excludeFolderIds,
  onClose,
  onSelect,
}: FolderPickerModalProps) => {
  const { tenantId } = useTenantContext();
  const insets = useSafeAreaInsets();

  const [currentParentId, setCurrentParentId] = useState<string | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbEntry[]>([{ id: null, name: 'All files' }]);
  const [newFolderMode, setNewFolderMode] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const excludeSet = new Set(excludeFolderIds ?? []);

  const fetchFolders = useCallback(() => {
    getFolders(tenantId, currentParentId)
      .then((result) => {
        const filtered = excludeSet.size > 0
          ? result.filter((f) => !excludeSet.has(f.id))
          : result;
        setFolders(filtered);
      })
      .catch(() => setFolders([]));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, currentParentId, excludeFolderIds]);

  useEffect(() => {
    if (visible) {
      setCurrentParentId(null);
      setBreadcrumbs([{ id: null, name: 'All files' }]);
      setNewFolderMode(false);
    }
  }, [visible]);

  useEffect(() => {
    if (visible) fetchFolders();
  }, [visible, fetchFolders]);

  const navigateInto = useCallback((folder: Folder) => {
    setCurrentParentId(folder.id);
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  }, []);

  const navigateTo = useCallback((index: number) => {
    const target = breadcrumbs[index];
    setCurrentParentId(target.id);
    setBreadcrumbs((prev) => prev.slice(0, index + 1));
  }, [breadcrumbs]);

  const handleCreateFolder = useCallback(async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    const id = generateId();
    await saveFolder({
      id,
      tenantId,
      parentId: currentParentId,
      name: trimmed,
      color: '#64748B',
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });
    setNewFolderMode(false);
    setNewFolderName('');
    fetchFolders();
  }, [newFolderName, tenantId, currentParentId, fetchFolders]);

  const buttonLabel = mode === 'copy' ? 'Paste to here' : 'Move here';

  const renderFolder = useCallback(({ item }: { item: Folder }) => (
    <TouchableOpacity style={fp.row} onPress={() => navigateInto(item)} activeOpacity={0.7}>
      <View style={fp.iconBox}>
        <Ionicons name="folder" size={28} color={colors.PRIMARY} />
      </View>
      <View style={fp.textCol}>
        <Text style={fp.name} numberOfLines={1}>{item.name}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
    </TouchableOpacity>
  ), [navigateInto]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={fp.container} edges={['top', 'bottom']}>
        <View style={fp.header}>
          <TouchableOpacity onPress={onClose} activeOpacity={0.6}>
            <Text style={fp.headerAction}>Close</Text>
          </TouchableOpacity>
          <Text style={fp.headerTitle}>All files</Text>
          <TouchableOpacity onPress={() => { setNewFolderMode(true); setNewFolderName(''); }} activeOpacity={0.6}>
            <Text style={fp.headerAction}>Create</Text>
          </TouchableOpacity>
        </View>

        <View style={fp.breadcrumbRow}>
          {breadcrumbs.map((bc, i) => (
            <React.Fragment key={bc.id ?? 'root'}>
              {i > 0 && <Ionicons name="play" size={8} color={colors.INK_3} style={{ marginHorizontal: 4 }} />}
              <TouchableOpacity onPress={() => navigateTo(i)} activeOpacity={0.6}>
                <Text style={i === breadcrumbs.length - 1 ? fp.breadcrumbActive : fp.breadcrumbLink}>
                  {bc.name}
                </Text>
              </TouchableOpacity>
            </React.Fragment>
          ))}
        </View>

        {newFolderMode && (
          <View style={fp.newFolderRow}>
            <TextInput
              style={fp.newFolderInput}
              value={newFolderName}
              onChangeText={setNewFolderName}
              placeholder="New folder name"
              placeholderTextColor={colors.INK_3}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreateFolder}
            />
            <TouchableOpacity onPress={handleCreateFolder} style={fp.newFolderBtn}>
              <Text style={fp.newFolderBtnText}>Add</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setNewFolderMode(false)} style={fp.newFolderCancel}>
              <Ionicons name="close" size={20} color={colors.INK_3} />
            </TouchableOpacity>
          </View>
        )}

        <FlatList
          data={folders}
          renderItem={renderFolder}
          keyExtractor={(item) => item.id}
          contentContainerStyle={fp.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={fp.empty}>
              <Text style={fp.emptyText}>No folders here</Text>
            </View>
          }
        />

        <View style={[fp.bottomBar, { paddingBottom: Math.max(insets.bottom, spacing.BASE) }]}>
          <TouchableOpacity
            style={fp.actionButton}
            onPress={() => onSelect(currentParentId)}
            activeOpacity={0.85}
          >
            <Text style={fp.actionButtonText}>{buttonLabel}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

// ── New Folder Dialog ──────────────────────────

interface NewFolderDialogProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export const NewFolderDialog = ({
  visible,
  onClose,
  onCreate,
}: NewFolderDialogProps) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (visible) setName('');
  }, [visible]);

  const handleCreate = useCallback(() => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    onClose();
  }, [name, onCreate, onClose]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={rn.wrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={rn.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <View style={rn.card}>
            <Text style={rn.title}>New Folder</Text>
            <View style={rn.inputRow}>
              <TextInput
                style={rn.input}
                value={name}
                onChangeText={(t) => { if (t.length <= MAX_NAME_LENGTH) setName(t); }}
                placeholder="Folder name"
                placeholderTextColor={colors.INK_3}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleCreate}
                maxLength={MAX_NAME_LENGTH}
              />
              <Text style={rn.charCount}>{name.length}/{MAX_NAME_LENGTH}</Text>
            </View>
            <View style={rn.inputUnderline} />
            <View style={rn.buttonRow}>
              <TouchableOpacity style={rn.btn} onPress={onClose} activeOpacity={0.7}>
                <Text style={rn.btnText}>Cancel</Text>
              </TouchableOpacity>
              <View style={rn.btnDivider} />
              <TouchableOpacity
                style={[rn.btn, !name.trim() && { opacity: 0.5 }]}
                onPress={handleCreate}
                activeOpacity={0.7}
                disabled={!name.trim()}
              >
                <Text style={rn.btnText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ── Multi-Select Bottom Bar ────────────────────

interface MultiSelectBarProps {
  count: number;
  onCopy?: () => void;
  onMove?: () => void;
  onDelete: () => void;
}

export const MultiSelectBar = ({
  count,
  onCopy,
  onMove,
  onDelete,
}: MultiSelectBarProps) => {
  const insets = useSafeAreaInsets();
  const disabled = count === 0;
  return (
    <View style={[ms.container, { paddingBottom: Math.max(insets.bottom, spacing.SM) }]}>
      {onCopy !== undefined && (
        <TouchableOpacity style={[ms.actionBtn, disabled && ms.actionBtnDisabled]} onPress={onCopy} activeOpacity={0.7} disabled={disabled}>
          <Ionicons name="copy-outline" size={22} color={disabled ? colors.INK_3 : colors.INK_2} />
          <Text style={[ms.actionLabel, disabled && ms.actionLabelDisabled]}>Copy</Text>
        </TouchableOpacity>
      )}
      {onMove !== undefined && (
        <TouchableOpacity style={[ms.actionBtn, disabled && ms.actionBtnDisabled]} onPress={onMove} activeOpacity={0.7} disabled={disabled}>
          <Ionicons name="move-outline" size={22} color={disabled ? colors.INK_3 : colors.INK_2} />
          <Text style={[ms.actionLabel, disabled && ms.actionLabelDisabled]}>Move</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity style={[ms.actionBtn, disabled && ms.actionBtnDisabled]} onPress={onDelete} activeOpacity={0.7} disabled={disabled}>
        <Ionicons name="trash-outline" size={22} color={disabled ? colors.INK_3 : colors.DANGER} />
        <Text style={[ms.actionLabel, !disabled && ms.actionLabelDanger, disabled && ms.actionLabelDisabled]}>Delete</Text>
      </TouchableOpacity>
    </View>
  );
};

// ── Action Sheet styles ────────────────────────

const as = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  panel: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.MD,
    ...shadows.SHEET,
  },
  grabber: { width: 40, height: 4, borderRadius: radii.PILL, backgroundColor: colors.SURFACE_2, alignSelf: 'center', marginBottom: spacing.BASE },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.MD, gap: spacing.SM },
  headerIcon: {
    width: 36, height: 36, borderRadius: radii.INPUT,
    backgroundColor: colors.SURFACE_2,
    alignItems: 'center', justifyContent: 'center',
  },
  headerName: { fontSize: 16, fontWeight: '600', color: colors.INK, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', height: sizes.LIST_ROW_MIN },
  actionIcon: {
    width: sizes.ICON_BOX, height: sizes.ICON_BOX,
    borderRadius: radii.INPUT,
    backgroundColor: colors.SURFACE_2,
    alignItems: 'center', justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  actionIconDanger: { backgroundColor: colors.DANGER + '15' },
  rowLabel: { flex: 1, fontSize: 16, fontWeight: '500', color: colors.INK },
  rowLabelDanger: { color: colors.DANGER },
});

// ── Details Sheet styles ───────────────────────

const ds = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  panel: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.LG,
    ...shadows.SHEET,
  },
  title: { fontSize: 20, fontWeight: '600', color: colors.INK, textAlign: 'center', marginBottom: spacing.LG },
  field: { marginBottom: spacing.LG },
  fieldLabel: { fontSize: 13, color: colors.INK_3, marginBottom: 4 },
  fieldValue: { fontSize: 16, fontWeight: '500', color: colors.INK },
  cancelBtn: { alignSelf: 'center', paddingVertical: spacing.BASE, paddingHorizontal: spacing.LG },
  cancelText: { fontSize: 16, fontWeight: '600', color: colors.PRIMARY },
});

// ── Rename Dialog styles ───────────────────────

const rn = StyleSheet.create({
  wrapper: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  card: {
    width: Dimensions.get('window').width - 48,
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    paddingTop: spacing.LG,
    paddingHorizontal: spacing.LG,
    paddingBottom: spacing.XS,
    ...shadows.CARD,
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.INK, marginBottom: spacing.LG },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, fontSize: 16, color: colors.INK, paddingVertical: 8 },
  charCount: { fontSize: 12, color: colors.INK_3 },
  inputUnderline: { height: 2, backgroundColor: colors.PRIMARY, marginBottom: spacing.LG },
  buttonRow: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.BORDER, marginHorizontal: -spacing.LG },
  btn: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  btnText: { fontSize: 16, fontWeight: '600', color: colors.PRIMARY },
  btnDivider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.BORDER },
});

// ── Delete Dialog styles ───────────────────────

const dl = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  card: {
    width: Dimensions.get('window').width - 48,
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    paddingTop: spacing.LG,
    paddingHorizontal: spacing.LG,
    paddingBottom: 0,
    ...shadows.CARD,
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.INK, textAlign: 'center', marginBottom: spacing.MD },
  body: { fontSize: 14, color: colors.INK_2, textAlign: 'center', lineHeight: 20, marginBottom: spacing.LG },
  buttonRow: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.BORDER, marginHorizontal: -spacing.LG },
  btn: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  cancelText: { fontSize: 16, fontWeight: '600', color: colors.PRIMARY },
  deleteText: { fontSize: 16, fontWeight: '600', color: colors.DANGER },
  btnDivider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.BORDER },
});

// ── Folder Picker styles ───────────────────────

const fp = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.BG },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.SCREEN_GUTTER, height: 52,
  },
  headerAction: { fontSize: 16, fontWeight: '600', color: colors.PRIMARY },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.INK },
  breadcrumbRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.SCREEN_GUTTER, marginBottom: spacing.MD, flexWrap: 'wrap' },
  breadcrumbLink: { fontSize: 13, fontWeight: '600', color: colors.INK_3 },
  breadcrumbActive: { fontSize: 13, fontWeight: '600', color: colors.PRIMARY },
  newFolderRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.SCREEN_GUTTER, marginBottom: spacing.MD, gap: 8 },
  newFolderInput: {
    flex: 1, height: 42, paddingHorizontal: 12,
    borderRadius: radii.INPUT, borderWidth: 1, borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE, fontSize: 14, color: colors.INK,
  },
  newFolderBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.INPUT, backgroundColor: colors.PRIMARY },
  newFolderBtnText: { fontSize: 14, fontWeight: '600', color: colors.SURFACE },
  newFolderCancel: { padding: 8 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.SCREEN_GUTTER, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.BORDER,
  },
  iconBox: {
    width: 48, height: 48, borderRadius: 10,
    backgroundColor: colors.PRIMARY + '15',
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  textCol: { flex: 1, marginRight: 8 },
  name: { fontSize: 15, fontWeight: '600', color: colors.INK },
  listContent: { flexGrow: 1, paddingBottom: 100 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: colors.INK_3 },
  bottomBar: {
    paddingHorizontal: spacing.SCREEN_GUTTER, paddingTop: spacing.BASE,
    borderTopWidth: 1, borderTopColor: colors.BORDER, backgroundColor: colors.SURFACE,
  },
  actionButton: {
    height: sizes.BUTTON_HEIGHT, borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY, alignItems: 'center', justifyContent: 'center',
  },
  actionButtonText: { fontSize: 16, fontWeight: '700', color: colors.SURFACE },
});

// ── Multi-select bar styles ────────────────────

const ms = StyleSheet.create({
  container: {
    flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center',
    backgroundColor: colors.SURFACE,
    borderTopWidth: 1, borderTopColor: colors.BORDER,
    paddingTop: spacing.SM, paddingBottom: spacing.SM,
  },
  actionBtn: { alignItems: 'center', gap: 4, paddingHorizontal: spacing.LG, paddingVertical: spacing.XS },
  actionBtnDisabled: { opacity: 0.35 },
  actionLabel: { fontSize: 11, fontWeight: '600', color: colors.INK_2 },
  actionLabelDanger: { color: colors.DANGER },
  actionLabelDisabled: { color: colors.INK_3 },
});
