import React, { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import { useTenantContext } from './TenantContext';
import { useSync } from '../hooks/useSync';
import { SYNC_ENABLED } from '../config/env';

interface SyncContextValue {
  syncing: boolean;
  lastSyncedAt: string | null;
  syncNow: () => Promise<void>;
}

const SyncContext = createContext<SyncContextValue>({
  syncing: false,
  lastSyncedAt: null,
  syncNow: async () => {},
});

export const useSyncContext = () => useContext(SyncContext);

interface SyncProviderProps {
  children: React.ReactNode;
}

export const SyncProvider = ({ children }: SyncProviderProps) => {
  const { isLoggedIn } = useAuth();
  const { tenantId } = useTenantContext();

  const { syncing, lastSyncedAt, syncNow } = useSync({
    tenantId,
    enabled: SYNC_ENABLED && isLoggedIn,
  });

  return (
    <SyncContext.Provider value={{ syncing, lastSyncedAt, syncNow }}>
      {children}
    </SyncContext.Provider>
  );
};
