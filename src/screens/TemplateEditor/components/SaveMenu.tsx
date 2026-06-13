// ──────────────────────────────────────────────
// TemplateEditor — Save Menu
// ──────────────────────────────────────────────
// Dropdown menu anchored under the Save button:
// Save / Save as Copy / Set as default.
// ──────────────────────────────────────────────

import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, shadows } from '../../../theme/tokens';

export type SaveAction = 'save' | 'copy' | 'default';

interface SaveMenuOption {
  action: SaveAction;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

const OPTIONS: SaveMenuOption[] = [
  { action: 'save', label: 'Save', icon: 'save-outline' },
  { action: 'copy', label: 'Save as Copy', icon: 'copy-outline' },
  { action: 'default', label: 'Set as default', icon: 'star-outline' },
];

interface SaveMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (action: SaveAction) => void;
}

export const SaveMenu = ({
  visible,
  onClose,
  onSelect,
}: SaveMenuProps): React.JSX.Element => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <Pressable style={styles.backdrop} onPress={onClose}>
      <View style={styles.menu}>
        {OPTIONS.map((option, index) => (
          <TouchableOpacity
            key={option.action}
            style={[styles.row, index > 0 && styles.rowBorder]}
            onPress={() => onSelect(option.action)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={option.label}
          >
            <Ionicons name={option.icon} size={18} color={colors.INK_2} />
            <Text style={styles.label}>{option.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </Pressable>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 34, 0.2)',
    paddingTop: 100,
    paddingRight: spacing.SCREEN_GUTTER,
    alignItems: 'flex-end',
  },
  menu: {
    minWidth: 200,
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    paddingVertical: spacing.XS,
    ...shadows.SHEET,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    paddingHorizontal: spacing.BASE,
    height: 48,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
  },
  label: {
    fontSize: typography.BODY,
    color: colors.INK,
    fontWeight: '500',
  },
});
