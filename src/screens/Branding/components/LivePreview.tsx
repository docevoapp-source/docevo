import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  type ImageSourcePropType,
} from 'react-native';

import { colors, spacing, radii, typography, shadows } from '../../../theme/tokens';

interface LivePreviewProps {
  /** Live brand color hex, e.g. "#003FD7" — drives logo bg and CTA. */
  brandColor: string;
  logoSource: ImageSourcePropType;
}

export const LivePreview = ({ brandColor, logoSource }: LivePreviewProps) => (
  <View style={styles.wrap}>
    <Text style={styles.heading}>Live Preview</Text>
    <View style={styles.doc}>
      {/* Header: logo + right-aligned placeholder lines */}
      <View style={styles.docHeader}>
        <View style={[styles.miniLogo, { backgroundColor: brandColor }]}>
          <Image
            source={logoSource}
            style={styles.miniLogoImg}
            resizeMode="cover"
            accessibilityLabel="Document mini logo"
          />
        </View>
        <View style={styles.headerRight}>
          <View style={styles.headerLineLg} />
          <View style={styles.headerLineSm} />
        </View>
      </View>

      {/* Body */}
      <View style={styles.body}>
        <View style={styles.titleBar} />
        <View style={styles.paraGroup}>
          <View style={styles.paraLine} />
          <View style={styles.paraLine} />
          <View style={[styles.paraLine, styles.paraLineShort]} />
        </View>
        <View style={styles.ctaRow}>
          <View style={[styles.ctaButton, { backgroundColor: brandColor }]} />
        </View>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrap: {},
  heading: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.BASE,
  },
  doc: {
    backgroundColor: colors.SURFACE,
    borderRadius: radii.CARD,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: spacing.XL,
    minHeight: 320,
    ...shadows.CARD,
  },
  docHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.XXL,
  },
  miniLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLogoImg: {
    width: '100%',
    height: '100%',
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  headerLineLg: {
    height: 12,
    width: 128,
    borderRadius: radii.PILL,
    backgroundColor: '#E7E8EA',
    marginBottom: spacing.SM,
  },
  headerLineSm: {
    height: 8,
    width: 96,
    borderRadius: radii.PILL,
    backgroundColor: '#F3F4F6',
  },
  body: {
    flex: 1,
  },
  titleBar: {
    height: 24,
    width: '75%',
    borderRadius: 6,
    backgroundColor: colors.INK,
    marginBottom: spacing.LG,
  },
  paraGroup: {
    gap: spacing.SM,
  },
  paraLine: {
    height: 8,
    width: '100%',
    borderRadius: radii.PILL,
    backgroundColor: '#E7E8EA',
  },
  paraLineShort: {
    width: '83%',
  },
  ctaRow: {
    marginTop: spacing.XL,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  ctaButton: {
    height: 40,
    width: 128,
    borderRadius: radii.INPUT,
  },
});
