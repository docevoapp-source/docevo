import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSyncContext } from '../context/SyncContext';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { SYNC_ENABLED } from '../config/env';
import { colors } from '../theme/tokens';

export const SyncIndicator = () => {
  const { syncing } = useSyncContext();
  const { isOnline } = useNetworkStatus();

  if (!SYNC_ENABLED) return null;

  if (syncing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={colors.PRIMARY} />
      </View>
    );
  }

  if (!isOnline) {
    return (
      <View style={styles.container}>
        <Ionicons name="cloud-offline-outline" size={18} color={colors.INK_3} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Ionicons name="cloud-done-outline" size={18} color={colors.SUCCESS} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
