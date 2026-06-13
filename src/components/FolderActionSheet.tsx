import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radii, sizes, shadows } from '../theme/tokens';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface ActionRow {
  key: string;
  label: string;
  icon: IoniconsName;
  destructive?: boolean;
}

const ACTIONS: ActionRow[] = [
  { key: 'rename', label: 'Rename', icon: 'pencil-outline' },
  { key: 'duplicate', label: 'Duplicate', icon: 'copy-outline' },
  { key: 'delete', label: 'Delete', icon: 'trash-outline', destructive: true },
];

interface FolderActionSheetProps {
  visible: boolean;
  folderName: string;
  onClose: () => void;
  onRename: (newName: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export const FolderActionSheet = ({
  visible,
  folderName,
  onClose,
  onRename,
  onDuplicate,
  onDelete,
}: FolderActionSheetProps) => {
  const insets = useSafeAreaInsets();
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(folderName);

  useEffect(() => {
    if (visible) {
      setRenaming(false);
      setNewName(folderName);
    }
  }, [visible, folderName]);

  const handleAction = useCallback(
    (key: string) => {
      if (key === 'rename') {
        setRenaming(true);
        return;
      }
      if (key === 'duplicate') {
        onDuplicate();
        onClose();
        return;
      }
      if (key === 'delete') {
        Alert.alert(
          'Delete Folder',
          `Are you sure you want to delete "${folderName}"? Documents inside won't be deleted.`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                onDelete();
                onClose();
              },
            },
          ],
        );
      }
    },
    [folderName, onDuplicate, onDelete, onClose],
  );

  const handleRenameSubmit = useCallback(() => {
    const trimmed = newName.trim();
    if (trimmed.length === 0 || trimmed === folderName) {
      setRenaming(false);
      return;
    }
    onRename(trimmed);
    onClose();
  }, [newName, folderName, onRename, onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable
          style={styles.overlay}
          onPress={onClose}
          accessibilityLabel="Close"
          accessibilityRole="button"
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing.LG) },
          ]}
        >
          <View style={styles.grabber} />

          {renaming ? (
            <View style={styles.renameContainer}>
              <Text style={styles.title}>Rename folder</Text>
              <TextInput
                style={styles.renameInput}
                value={newName}
                onChangeText={setNewName}
                autoFocus
                selectTextOnFocus
                returnKeyType="done"
                onSubmitEditing={handleRenameSubmit}
              />
              <View style={styles.renameButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setRenaming(false)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleRenameSubmit}
                  activeOpacity={0.85}
                >
                  <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.header}>
                <View style={styles.folderIconBox}>
                  <Ionicons name="folder" size={20} color={colors.PRIMARY} />
                </View>
                <Text style={styles.folderLabel} numberOfLines={1}>
                  {folderName}
                </Text>
              </View>
              {ACTIONS.map((action) => (
                <TouchableOpacity
                  key={action.key}
                  style={styles.row}
                  activeOpacity={0.7}
                  onPress={() => handleAction(action.key)}
                  accessibilityLabel={action.label}
                  accessibilityRole="button"
                >
                  <View
                    style={[
                      styles.actionIconBox,
                      action.destructive && styles.actionIconBoxDestructive,
                    ]}
                  >
                    <Ionicons
                      name={action.icon}
                      size={20}
                      color={action.destructive ? colors.DANGER : colors.INK_2}
                    />
                  </View>
                  <Text
                    style={[
                      styles.rowLabel,
                      action.destructive && styles.rowLabelDestructive,
                    ]}
                  >
                    {action.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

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
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');

  useEffect(() => {
    if (visible) setName('');
  }, [visible]);

  const handleCreate = useCallback(() => {
    const trimmed = name.trim();
    if (trimmed.length === 0) return;
    onCreate(trimmed);
    onClose();
  }, [name, onCreate, onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable
          style={styles.overlay}
          onPress={onClose}
          accessibilityLabel="Close"
          accessibilityRole="button"
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing.LG) },
          ]}
        >
          <View style={styles.grabber} />
          <Text style={styles.title}>New Folder</Text>
          <TextInput
            style={styles.renameInput}
            value={name}
            onChangeText={setName}
            placeholder="Folder name"
            placeholderTextColor={colors.INK_3}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleCreate}
          />
          <View style={styles.renameButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, !name.trim() && { opacity: 0.5 }]}
              onPress={handleCreate}
              activeOpacity={0.85}
              disabled={!name.trim()}
            >
              <Text style={styles.saveText}>Create</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.MD,
    ...shadows.SHEET,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE_2,
    alignSelf: 'center',
    marginBottom: spacing.BASE,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.MD,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.MD,
    gap: spacing.SM,
  },
  folderIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.INPUT,
    backgroundColor: colors.PRIMARY + '1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK,
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.LIST_ROW_MIN,
  },
  actionIconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.INPUT,
    backgroundColor: colors.SURFACE_2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  actionIconBoxDestructive: {
    backgroundColor: colors.DANGER + '15',
  },
  rowLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.INK,
  },
  rowLabelDestructive: {
    color: colors.DANGER,
  },
  renameContainer: {
    gap: spacing.MD,
  },
  renameInput: {
    height: sizes.INPUT_HEIGHT,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: '#F3F4F6',
    fontSize: 14,
    color: colors.INK,
  },
  renameButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.SM,
  },
  cancelButton: {
    paddingHorizontal: spacing.LG,
    paddingVertical: spacing.SM,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.INK_2,
  },
  saveButton: {
    paddingHorizontal: spacing.LG,
    paddingVertical: spacing.SM,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
  },
  saveText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
