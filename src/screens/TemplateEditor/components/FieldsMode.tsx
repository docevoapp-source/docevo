import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DraggableFlatList, {
  type RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../../theme/tokens';
import type { FieldType, SectionBlockType, TemplateField, TemplateSection } from '../../../types';
import { TableEditor } from './TableEditor';
import { HeaderEditorCard } from './HeaderEditorCard';
import { FooterEditorCard } from './FooterEditorCard';

const SECTION_ICONS: Record<SectionBlockType, React.ComponentProps<typeof Ionicons>['name']> = {
  header: 'business-outline',
  'info-card': 'person-outline',
  table: 'grid-outline',
  'terms-list': 'list-outline',
  'text-block': 'document-text-outline',
  'signature-row': 'pencil-outline',
  checklist: 'checkbox-outline',
  'image-block': 'image-outline',
  divider: 'remove-outline',
  spacer: 'resize-outline',
  'page-break': 'return-down-forward-outline',
  footer: 'ribbon-outline',
};

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'Text',
  date: 'Date',
  money: 'Money',
  phone: 'Phone',
  email: 'Email',
  multiline: 'Long text',
  choice: 'Choice',
  number: 'Number',
};

interface FieldsModeProps {
  sections: TemplateSection[];
  onToggleVisibility: (sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
  onDuplicateSection: (sectionId: string) => void;
  onAddField: (sectionId: string) => void;
  onAddSection: () => void;
  onStylePress?: (sectionId: string) => void;
  onEditField: (sectionId: string, field: TemplateField) => void;
  onReorderSections: (sections: TemplateSection[]) => void;
  onRenameSection: (sectionId: string, newTitle: string) => void;
  onUpdateField: (sectionId: string, field: TemplateField) => void;
  onAddTableRow: (sectionId: string) => void;
  onDeleteTableRow: (sectionId: string, fieldId: string) => void;
  onUploadHeaderLogo?: (sectionId: string) => void;
  onUpdateHeaderLayout?: (sectionId: string, layout: string) => void;
  onUpdateHeaderTagline?: (sectionId: string, value: string) => void;
  onUpdateFooterBlessingLine?: (sectionId: string, value: string) => void;
  onUpdateFooterNote?: (sectionId: string, value: string) => void;
  onUpdateHeaderTypeOption?: (sectionId: string, key: string, value: unknown) => void;
  onUpdateBlockOptions?: (sectionId: string, options: Record<string, unknown>) => void;
}

export const FieldsMode = ({
  sections,
  onToggleVisibility,
  onDeleteSection,
  onDuplicateSection,
  onAddField,
  onAddSection,
  onStylePress,
  onEditField,
  onReorderSections,
  onRenameSection,
  onUpdateField,
  onAddTableRow,
  onDeleteTableRow,
  onUploadHeaderLogo,
  onUpdateHeaderLayout,
  onUpdateHeaderTagline,
  onUpdateFooterBlessingLine,
  onUpdateFooterNote,
  onUpdateHeaderTypeOption,
  onUpdateBlockOptions,
}: FieldsModeProps): React.JSX.Element => {
  const ordered = [...sections].sort((a, b) => a.order - b.order);

  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const titleInputRef = useRef<TextInput>(null);

  const startRenaming = useCallback((section: TemplateSection) => {
    setEditingTitleId(section.id);
    setTitleDraft(section.title);
  }, []);

  const commitRename = useCallback(
    (sectionId: string) => {
      const trimmed = titleDraft.trim();
      if (trimmed) {
        onRenameSection(sectionId, trimmed);
      }
      setEditingTitleId(null);
    },
    [titleDraft, onRenameSection]
  );

  const handleLongPress = useCallback(
    (section: TemplateSection) => {
      Alert.alert(section.title, undefined, [
        {
          text: 'Duplicate',
          onPress: () => onDuplicateSection(section.id),
        },
        ...(section.removable
          ? [
              {
                text: 'Delete',
                style: 'destructive' as const,
                onPress: () =>
                  Alert.alert('Delete Block', `Remove "${section.title}"?`, [
                    { text: 'Cancel', style: 'cancel' as const },
                    { text: 'Delete', style: 'destructive' as const, onPress: () => onDeleteSection(section.id) },
                  ]),
              },
            ]
          : []),
        { text: 'Cancel', style: 'cancel' },
      ]);
    },
    [onDuplicateSection, onDeleteSection]
  );

  const handleDragEnd = useCallback(
    ({ data }: { data: TemplateSection[] }) => {
      const reordered = data.map((s, i) => ({ ...s, order: i }));
      onReorderSections(reordered);
    },
    [onReorderSections]
  );

  const renderItem = useCallback(
    ({ item: section, drag, isActive }: RenderItemParams<TemplateSection>) => {
      if (section.type === 'header' && onUploadHeaderLogo && onUpdateHeaderLayout && onUpdateHeaderTagline) {
        return (
          <ScaleDecorator>
            <View style={isActive ? { opacity: 0.92 } : undefined}>
              <HeaderEditorCard
                section={section}
                onUpdateTagline={onUpdateHeaderTagline}
                onUploadLogo={onUploadHeaderLogo}
                onUpdateLayout={onUpdateHeaderLayout}
                onToggleVisibility={onToggleVisibility}
                onStylePress={onStylePress}
                onUpdateTypeOption={onUpdateHeaderTypeOption}
              />
            </View>
          </ScaleDecorator>
        );
      }

      if (section.type === 'footer' && onUpdateFooterBlessingLine && onUpdateFooterNote) {
        return (
          <ScaleDecorator>
            <View style={isActive ? { opacity: 0.92 } : undefined}>
              <FooterEditorCard
                section={section}
                onUpdateBlessingLine={onUpdateFooterBlessingLine}
                onUpdateFooterNote={onUpdateFooterNote}
                onToggleVisibility={onToggleVisibility}
                onStylePress={onStylePress}
              />
            </View>
          </ScaleDecorator>
        );
      }

      const hidden = !section.visible;
      const dataFields = section.fields.filter((f) => f.label !== 'row');
      const isTable = section.type === 'table';

      const cardHeaderContent = (
        <View style={styles.cardHeader}>
          <View style={styles.sectionIconBox}>
            <Ionicons
              name={SECTION_ICONS[section.type]}
              size={20}
              color={colors.PRIMARY}
            />
          </View>
          <View style={styles.headerText}>
            {editingTitleId === section.id ? (
              <TextInput
                ref={titleInputRef}
                style={styles.titleInput}
                value={titleDraft}
                onChangeText={setTitleDraft}
                onBlur={() => commitRename(section.id)}
                onSubmitEditing={() => commitRename(section.id)}
                autoFocus
                selectTextOnFocus
                returnKeyType="done"
              />
            ) : (
              <TouchableOpacity
                onPress={() => startRenaming(section)}
                activeOpacity={0.7}
              >
                <Text style={styles.sectionTitle}>{section.title}</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.sectionSubtitle}>
              {dataFields.length > 0
                ? `${dataFields.length} ${dataFields.length === 1 ? 'field' : 'fields'}`
                : isTable
                  ? 'Line items table'
                  : 'No fields yet'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            {onStylePress && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => onStylePress(section.id)}
                accessibilityRole="button"
                accessibilityLabel="Customize block style"
              >
                <Ionicons name="color-wand-outline" size={20} color={colors.PRIMARY} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onToggleVisibility(section.id)}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Show section' : 'Hide section'}
            >
              <Ionicons
                name={hidden ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={hidden ? colors.PRIMARY : colors.INK_2}
              />
            </TouchableOpacity>
            <View style={styles.dragHandle} accessibilityLabel="Hold to reorder">
              <Ionicons name="reorder-three" size={22} color={colors.INK_3} />
            </View>
          </View>
        </View>
      );

      if (isTable) {
        return (
          <ScaleDecorator>
            <View
              style={[
                styles.card,
                hidden && styles.cardHidden,
                isActive && styles.cardDragging,
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.95}
                onLongPress={drag}
                delayLongPress={200}
                disabled={isActive}
                onPress={() => handleLongPress(section)}
              >
                {cardHeaderContent}
              </TouchableOpacity>
              <TableEditor
                sectionId={section.id}
                fields={section.fields}
                typeOptions={section.typeOptions}
                onUpdateField={onUpdateField}
                onAddRow={onAddTableRow}
                onDeleteRow={onDeleteTableRow}
                onUpdateTypeOptions={onUpdateBlockOptions}
              />
            </View>
          </ScaleDecorator>
        );
      }

      return (
        <ScaleDecorator>
          <TouchableOpacity
            activeOpacity={0.95}
            onLongPress={drag}
            delayLongPress={200}
            disabled={isActive}
            onPress={() => handleLongPress(section)}
            style={[
              styles.card,
              hidden && styles.cardHidden,
              isActive && styles.cardDragging,
            ]}
          >
            {cardHeaderContent}

            {/* Field rows */}
            {dataFields.length > 0 && (
              <View style={styles.fieldList}>
                {[...dataFields]
                  .sort((a, b) => a.order - b.order)
                  .map((fieldItem) => (
                    <View key={fieldItem.id} style={styles.fieldRow}>
                      <Text style={styles.fieldLabel} numberOfLines={1}>
                        {fieldItem.label}
                      </Text>
                      <View style={styles.typeChip}>
                        <Text style={styles.typeChipText}>
                          {FIELD_TYPE_LABELS[fieldItem.type]}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => onEditField(section.id, fieldItem)}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${fieldItem.label}`}
                      >
                        <Ionicons name="create-outline" size={18} color={colors.INK_3} />
                      </TouchableOpacity>
                    </View>
                  ))}
              </View>
            )}

            {/* Add field / image */}
            <TouchableOpacity
              style={styles.addFieldButton}
              onPress={() => onAddField(section.id)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={section.type === 'image-block' ? 'Add image' : section.type === 'header' ? 'Add logo' : 'Add field'}
            >
              <Ionicons
                name={section.type === 'image-block' || section.type === 'header' ? 'image-outline' : 'add'}
                size={18}
                color={colors.PRIMARY}
              />
              <Text style={styles.addFieldLabel}>
                {section.type === 'image-block' ? 'Add Image' : section.type === 'header' ? 'Add Logo' : 'Add Field'}
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </ScaleDecorator>
      );
    },
    [
      editingTitleId,
      titleDraft,
      onToggleVisibility,
      onStylePress,
      onEditField,
      onAddField,
      onUpdateField,
      onAddTableRow,
      onDeleteTableRow,
      onUploadHeaderLogo,
      onUpdateHeaderLayout,
      onUpdateHeaderTagline,
      onUpdateFooterBlessingLine,
      onUpdateFooterNote,
      onUpdateHeaderTypeOption,
      onUpdateBlockOptions,
      handleLongPress,
      startRenaming,
      commitRename,
    ]
  );

  return (
    <View style={styles.container}>
      <DraggableFlatList
        data={ordered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        onDragEnd={handleDragEnd}
        containerStyle={styles.listContainer}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          <TouchableOpacity
            style={styles.addSectionButton}
            onPress={onAddSection}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Add section"
          >
            <Ionicons name="add-circle-outline" size={22} color={colors.INK_3} />
            <Text style={styles.addSectionLabel}>Add Section</Text>
          </TouchableOpacity>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.MD,
    paddingTop: spacing.MD,
    paddingBottom: spacing.XXL,
    gap: spacing.BASE,
  },
  card: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: sizes.CARD_PADDING,
    ...shadows.CARD,
  },
  cardHidden: {
    opacity: 0.6,
  },
  cardDragging: {
    opacity: 0.92,
    borderColor: colors.PRIMARY,
    ...shadows.SHEET,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
  },
  sectionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.SURFACE_2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dragHandle: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK,
  },
  titleInput: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK,
    paddingVertical: 2,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.PRIMARY,
    margin: 0,
  },
  sectionSubtitle: {
    fontSize: typography.CAPTION,
    color: colors.INK_3,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.XS,
  },
  actionButton: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldList: {
    marginTop: spacing.BASE,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    paddingTop: spacing.SM,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    paddingVertical: spacing.SM,
  },
  fieldLabel: {
    flex: 1,
    fontSize: typography.BODY,
    color: colors.INK_2,
  },
  typeChip: {
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE_2,
  },
  typeChipText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_3,
  },
  editButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addFieldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    height: 40,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: `${colors.PRIMARY}4D`,
    marginTop: spacing.BASE,
  },
  addFieldLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  addSectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.SM,
    height: 56,
    borderRadius: radii.CARD,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.BORDER,
    marginTop: spacing.SM,
  },
  addSectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK_3,
  },
});
