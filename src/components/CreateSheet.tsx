// ──────────────────────────────────────────────
// Docevo — Create Bottom Sheet
// ──────────────────────────────────────────────
// Modal bottom sheet opened by the center FAB.
// Matches designs/stitch/create-sheet.html:
// dark overlay, grabber, "Create new" title and
// three option rows (document / template / folder).
// ──────────────────────────────────────────────

import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../theme/tokens';

export type CreateOption = 'document' | 'template' | 'folder';

interface CreateSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (option: CreateOption) => void;
}

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface SheetOption {
  key: CreateOption;
  label: string;
  icon: IoniconsName;
}

const OPTIONS: SheetOption[] = [
  { key: 'document', label: 'New Document', icon: 'document-text-outline' },
  { key: 'template', label: 'New Template', icon: 'color-palette-outline' },
];

export const CreateSheet = ({ visible, onClose, onSelect }: CreateSheetProps) => {
  const insets = useSafeAreaInsets();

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
          accessibilityLabel="Close create sheet"
          accessibilityRole="button"
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing.LG) },
          ]}
        >
          <View style={styles.grabber} />
          <Text style={styles.title}>Create new</Text>
          {OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={styles.row}
              activeOpacity={0.7}
              onPress={() => onSelect(option.key)}
              accessibilityLabel={option.label}
              accessibilityRole="button"
            >
              <View style={styles.iconBox}>
                <Ionicons name={option.icon} size={22} color={colors.PRIMARY} />
              </View>
              <Text style={styles.rowLabel}>{option.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.INK_3} />
            </TouchableOpacity>
          ))}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.LIST_ROW_MIN,
  },
  iconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.INPUT,
    backgroundColor: colors.PRIMARY + '1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  rowLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.INK,
  },
});
