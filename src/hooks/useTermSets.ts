import { useCallback, useEffect, useState } from 'react';
import type { TermSet } from '../types';
import { getTermSets, saveTermSet, deleteTermSet, generateId } from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useTermSets = () => {
  const { tenantId } = useTenantContext();
  const [termSets, setTermSets] = useState<TermSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    getTermSets(tenantId)
      .then(setTermSets)
      .catch(() => setTermSets([]))
      .finally(() => setLoading(false));
  }, [tenantId, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const save = useCallback(async (ts: TermSet) => {
    await saveTermSet(ts);
    setTermSets((prev) => {
      const idx = prev.findIndex((t) => t.id === ts.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = ts;
        return next;
      }
      return [...prev, ts];
    });
  }, []);

  const create = useCallback(async (name: string, terms: string[]): Promise<TermSet> => {
    const now = new Date().toISOString();
    const ts: TermSet = {
      id: generateId(),
      tenantId,
      name,
      terms,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await saveTermSet(ts);
    setTermSets((prev) => [...prev, ts]);
    return ts;
  }, [tenantId]);

  const remove = useCallback(async (id: string) => {
    await deleteTermSet(id);
    setTermSets((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { termSets, loading, refresh, save, create, remove };
};
