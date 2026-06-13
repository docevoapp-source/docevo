import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Tenant } from '../types';
import { getTenant, saveTenant } from '../services/database';

const DEFAULT_TENANT_ID = 'default';

interface TenantContextValue {
  tenant: Tenant | null;
  tenantId: string;
  loading: boolean;
  updateTenant: (updated: Tenant) => Promise<void>;
  refreshTenant: () => void;
}

const TenantContext = createContext<TenantContextValue>({
  tenant: null,
  tenantId: DEFAULT_TENANT_ID,
  loading: true,
  updateTenant: async () => {},
  refreshTenant: () => {},
});

export const useTenantContext = () => useContext(TenantContext);

interface TenantProviderProps {
  children: React.ReactNode;
}

export const TenantProvider = ({ children }: TenantProviderProps) => {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const tenantId = tenant?.id ?? DEFAULT_TENANT_ID;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getTenant()
      .then((t) => {
        if (!cancelled) setTenant(t);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [refreshKey]);

  const updateTenant = useCallback(async (updated: Tenant) => {
    await saveTenant(updated);
    setTenant(updated);
  }, []);

  const refreshTenant = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  return (
    <TenantContext.Provider value={{ tenant, tenantId, loading, updateTenant, refreshTenant }}>
      {children}
    </TenantContext.Provider>
  );
};
