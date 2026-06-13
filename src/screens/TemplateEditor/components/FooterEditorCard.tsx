import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes, shadows } from '../../../theme/tokens';
import type { TemplateSection } from '../../../types';

interface FooterEditorCardProps {
  section: TemplateSection;
  onUpdateBlessingLine: (sectionId: string, value: string) => void;
  onUpdateFooterNote: (sectionId: string, value: string) => void;
  onToggleVisibility: (sectionId: string) => void;
  onStylePress?: (sectionId: string) => void;
}

const getBlessingLine = (section: TemplateSection): string => {
  const f = section.fields.find((ff) => {
    const lower = ff.label.toLowerCase();
    return lower === 'blessing line' || lower === 'message' || lower === 'closing';
  });
  return f?.value ?? '';
};

const getFooterNote = (section: TemplateSection): string => {
  const f = section.fields.find((ff) => {
    const lower = ff.label.toLowerCase();
    return lower === 'footer note' || lower === 'note' || lower === 'secondary';
  });
  return f?.value ?? '';
};

export const FooterEditorCard = ({
  section,
  onUpdateBlessingLine,
  onUpdateFooterNote,
  onToggleVisibility,
  onStylePress,
}: FooterEditorCardProps): React.JSX.Element => {
  const [blessingLine, setBlessingLine] = useState(getBlessingLine(section));
  const [footerNote, setFooterNote] = useState(getFooterNote(section));

  const hidden = !section.visible;

  return (
    <View style={[styles.card, hidden && styles.cardHidden]}>
      {/* Card header row */}
      <View style={styles.headerRow}>
        <View style={styles.iconBox}>
          <Ionicons name="ribbon-outline" size={20} color={colors.PRIMARY} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.cardTitle}>Document Footer</Text>
          <Text style={styles.cardSubtitle}>Closing message at bottom of document</Text>
        </View>
        <View style={styles.headerActions}>
          {onStylePress && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onStylePress(section.id)}
              accessibilityRole="button"
              accessibilityLabel="Style footer"
            >
              <Ionicons name="color-wand-outline" size={20} color={colors.PRIMARY} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onToggleVisibility(section.id)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show footer' : 'Hide footer'}
          >
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={hidden ? colors.PRIMARY : colors.INK_2}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Mini preview */}
      <View style={styles.previewBox}>
        <View style={styles.previewDivider} />
        <Text style={styles.previewMotif}>✦</Text>
        <Text style={styles.previewBlessingLine} numberOfLines={2}>
          {blessingLine || 'Thank You For Business With Us!'}
        </Text>
        {!!footerNote && (
          <Text style={styles.previewNote} numberOfLines={1}>
            {footerNote}
          </Text>
        )}
      </View>

      {/* Editable fields */}
      <View style={styles.fieldsWrap}>
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Closing Message</Text>
          <TextInput
            style={styles.input}
            value={blessingLine}
            onChangeText={(text) => {
              setBlessingLine(text);
              onUpdateBlessingLine(section.id, text);
            }}
            placeholder="e.g. Thank You For Business With Us!"
            placeholderTextColor={colors.INK_3}
            returnKeyType="done"
            accessibilityLabel="Footer closing message"
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Secondary Note (optional)</Text>
          <TextInput
            style={styles.input}
            value={footerNote}
            onChangeText={(text) => {
              setFooterNote(text);
              onUpdateFooterNote(section.id, text);
            }}
            placeholder="e.g. GSTIN · +91 98200 11223"
            placeholderTextColor={colors.INK_3}
            returnKeyType="done"
            accessibilityLabel="Footer secondary note"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.SURFACE_2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK,
  },
  cardSubtitle: {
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
  previewBox: {
    marginTop: spacing.MD,
    paddingTop: spacing.MD,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    alignItems: 'center',
    backgroundColor: colors.SURFACE_2,
    borderRadius: radii.INPUT,
    paddingBottom: spacing.BASE,
  },
  previewDivider: {
    width: '60%',
    height: 1,
    backgroundColor: colors.BORDER,
    marginBottom: spacing.SM,
    opacity: 0.5,
  },
  previewMotif: {
    fontSize: 14,
    color: colors.INK_3,
    marginBottom: spacing.XS,
  },
  previewBlessingLine: {
    fontSize: typography.CAPTION,
    fontWeight: '500',
    color: colors.INK_2,
    textAlign: 'center',
    paddingHorizontal: spacing.MD,
  },
  previewNote: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
    marginTop: spacing.XS,
    textAlign: 'center',
  },
  fieldsWrap: {
    marginTop: spacing.MD,
    gap: spacing.BASE,
  },
  fieldGroup: {
    gap: spacing.XS,
  },
  fieldLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
    textTransform: 'uppercase',
  },
  input: {
    height: sizes.INPUT_HEIGHT,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    paddingHorizontal: spacing.MD,
    fontSize: typography.BODY,
    color: colors.INK,
    backgroundColor: colors.SURFACE,
  },
});
