import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../../theme/tokens';
import type { FieldType, TemplateField } from '../../../types';

const FIELD_TYPES: Array<{ value: FieldType; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }> = [
  { value: 'text', label: 'Text', icon: 'text-outline' },
  { value: 'multiline', label: 'Long Text', icon: 'document-text-outline' },
  { value: 'number', label: 'Number', icon: 'calculator-outline' },
  { value: 'money', label: 'Money', icon: 'cash-outline' },
  { value: 'date', label: 'Date', icon: 'calendar-outline' },
  { value: 'phone', label: 'Phone', icon: 'call-outline' },
  { value: 'email', label: 'Email', icon: 'mail-outline' },
  { value: 'choice', label: 'Choice', icon: 'list-outline' },
];

interface FieldEditSheetProps {
  visible: boolean;
  field: TemplateField | null;
  onClose: () => void;
  onSave: (field: TemplateField) => void;
  onDelete: (fieldId: string) => void;
}

export const FieldEditSheet = ({
  visible,
  field,
  onClose,
  onSave,
  onDelete,
}: FieldEditSheetProps): React.JSX.Element => {
  const [label, setLabel] = useState('');
  const [type, setType] = useState<FieldType>('text');
  const [value, setValue] = useState('');
  const [required, setRequired] = useState(false);

  useEffect(() => {
    if (field) {
      setLabel(field.label);
      setType(field.type);
      setValue(field.value);
      setRequired(field.required);
    }
  }, [field]);

  const handleSave = useCallback(() => {
    if (!field) return;
    onSave({
      ...field,
      label: label.trim() || field.label,
      type,
      value,
      required,
    });
    onClose();
  }, [field, label, type, value, required, onSave, onClose]);

  const handleDelete = useCallback(() => {
    if (!field) return;
    Alert.alert(
      'Delete Field',
      `Remove "${field.label}" from this block?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete(field.id);
            onClose();
          },
        },
      ]
    );
  }, [field, onDelete, onClose]);

  if (!field) return <></>;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Edit Field</Text>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={20} color={colors.DANGER} />
            </TouchableOpacity>
          </View>

          {/* Label */}
          <Text style={styles.fieldLabel}>Label</Text>
          <TextInput
            style={styles.input}
            value={label}
            onChangeText={setLabel}
            placeholder="Field label"
            placeholderTextColor={colors.INK_3}
            returnKeyType="done"
          />

          {/* Type */}
          <Text style={styles.fieldLabel}>Type</Text>
          <View style={styles.typeGrid}>
            {FIELD_TYPES.map((ft) => {
              const active = type === ft.value;
              return (
                <TouchableOpacity
                  key={ft.value}
                  style={[styles.typeChip, active && styles.typeChipActive]}
                  onPress={() => setType(ft.value)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={ft.icon}
                    size={16}
                    color={active ? colors.PRIMARY : colors.INK_3}
                  />
                  <Text style={[styles.typeChipText, active && styles.typeChipTextActive]}>
                    {ft.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Default value */}
          <Text style={styles.fieldLabel}>Default Value</Text>
          <TextInput
            style={[styles.input, type === 'multiline' && styles.inputMultiline]}
            value={value}
            onChangeText={setValue}
            placeholder="Optional default value"
            placeholderTextColor={colors.INK_3}
            multiline={type === 'multiline'}
            numberOfLines={type === 'multiline' ? 3 : 1}
            keyboardType={
              type === 'number' || type === 'money' ? 'numeric' :
              type === 'phone' ? 'phone-pad' :
              type === 'email' ? 'email-address' : 'default'
            }
          />

          {/* Required toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Required</Text>
            <Switch
              value={required}
              onValueChange={setRequired}
              trackColor={{ false: colors.BORDER, true: `${colors.PRIMARY}66` }}
              thumbColor={required ? colors.PRIMARY : colors.SURFACE_2}
            />
          </View>

          {/* Save */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.85}>
            <Text style={styles.saveLabel}>Save Changes</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 34, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.LG,
    paddingTop: spacing.MD,
    paddingBottom: spacing.XL,
    maxHeight: '85%',
    ...shadows.SHEET,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE_2,
    marginBottom: spacing.BASE,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.BASE,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
  },
  deleteButton: {
    width: sizes.TOUCH_TARGET,
    height: sizes.TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
    marginBottom: spacing.SM,
    marginTop: spacing.MD,
  },
  input: {
    height: sizes.INPUT_HEIGHT,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    paddingHorizontal: spacing.BASE,
    fontSize: typography.BODY,
    color: colors.INK,
  },
  inputMultiline: {
    height: 90,
    paddingTop: spacing.MD,
    textAlignVertical: 'top',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.SM,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
    paddingVertical: spacing.SM,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
  },
  typeChipActive: {
    borderColor: colors.PRIMARY,
    backgroundColor: `${colors.PRIMARY}0D`,
  },
  typeChipText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_3,
  },
  typeChipTextActive: {
    color: colors.PRIMARY,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.LG,
    paddingVertical: spacing.SM,
  },
  toggleLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK_2,
  },
  saveButton: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.LG,
  },
  saveLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.SURFACE,
  },
});
