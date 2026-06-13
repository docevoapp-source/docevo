import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface DocevoLogoProps {
  size?: number;
  showWordmark?: boolean;
  markColor?: string;
  accentColor?: string;
}

export const DocevoLogo = ({
  size = 28,
  showWordmark = true,
  markColor = '#2F5AF3',
  accentColor = '#A5B4FC',
}: DocevoLogoProps) => (
  <View style={styles.row}>
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      accessibilityLabel="Docevo logo mark"
    >
      <Path
        d="M30 25 V75 C30 75 30 85 45 85 H60 C75 85 85 75 85 60 C85 45 75 35 60 35 H45 V55 H70"
        fill="none"
        stroke={markColor}
        strokeWidth={12}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M45 55 H30"
        fill="none"
        stroke={accentColor}
        strokeWidth={12}
        strokeLinecap="round"
      />
    </Svg>
    {showWordmark && (
      <Text style={[styles.wordmark, { fontSize: size * 0.86, color: '#003FD7' }]}>
        Docevo
      </Text>
    )}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  wordmark: {
    fontWeight: '600',
    letterSpacing: -0.24,
  },
});
