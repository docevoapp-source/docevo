import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes } from '../../../theme/tokens';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

export interface OperationRowData {
  key: string;
  icon: IoniconsName;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  trailingValue?: string;
  onPress: () => void;
}

interface OperationRowProps {
  row: OperationRowData;
}

export const OperationRow = ({ row }: OperationRowProps) => (
  <TouchableOpacity
    style={styles.row}
    activeOpacity={0.7}
    onPress={row.onPress}
    accessibilityRole="button"
    accessibilityLabel={row.title}
  >
    <View style={styles.left}>
      <View style={[styles.iconBox, { backgroundColor: row.iconBg }]}>
        <Ionicons name={row.icon} size={22} color={row.iconColor} />
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {row.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {row.subtitle}
        </Text>
      </View>
    </View>

    <View style={styles.trailing}>
      {row.trailingValue != null && (
        <Text style={styles.trailingValue}>{row.trailingValue}</Text>
      )}
      <Ionicons name="chevron-forward" size={20} color="#C4C5D8" />
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: sizes.CARD_PADDING,
    paddingVertical: sizes.CARD_PADDING,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.SM,
  },
  iconBox: {
    width: sizes.ICON_BOX,
    height: sizes.ICON_BOX,
    borderRadius: radii.INPUT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.BASE,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK,
  },
  subtitle: {
    fontSize: 14,
    color: colors.INK_3,
    marginTop: 2,
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trailingValue: {
    fontSize: typography.CAPTION,
    fontWeight: '500',
    color: colors.INK_3,
    marginRight: spacing.SM,
  },
});
