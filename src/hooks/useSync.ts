import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { syncAll } from '../services/sync';
import { useNetworkStatus } from './useNetworkStatus';

const SYNC_INTERVAL_MS = 30_000;

interface UseSyncOptions {
  tenantId: string;
  enabled: boolean;
}

export const useSync = ({ tenantId, enabled }: UseSyncOptions) => {
  const { isOnline } = useNetworkStatus();
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const syncingRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const doSync = useCallback(async () => {
    if (syncingRef.current || !isOnline || !enabled || !tenantId) return;
    syncingRef.current = true;
    setSyncing(true);
    try {
      await syncAll(tenantId);
      setLastSyncedAt(new Date().toISOString());
    } catch {
      // Silent — retry next cycle
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [isOnline, enabled, tenantId]);

  useEffect(() => {
    if (!enabled || !isOnline) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    doSync();

    intervalRef.current = setInterval(doSync, SYNC_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, isOnline, doSync]);

  useEffect(() => {
    if (!enabled) return;

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && isOnline) {
        doSync();
      }
    });

    return () => sub.remove();
  }, [enabled, isOnline, doSync]);

  return { syncing, lastSyncedAt, syncNow: doSync };
};
