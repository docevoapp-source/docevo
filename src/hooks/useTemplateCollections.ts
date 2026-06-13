import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { TemplateCollection } from '../types';
import {
  getTemplateCollections,
  saveTemplateCollection,
  deleteTemplateCollection,
  getTemplateCollectionCount,
  generateId,
} from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useTemplateCollections = () => {
  const { tenantId } = useTenantContext();
  const [collections, setCollections] = useState<TemplateCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    getTemplateCollections(tenantId)
      .then(setCollections)
      .catch(() => setCollections([]))
      .finally(() => setLoading(false));
  }, [tenantId, refreshKey]);

  useEffect(() => { fetch(); }, [fetch]);
  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  return { collections, loading, refresh };
};

export const useCreateTemplateCollection = () => {
  const { tenantId } = useTenantContext();

  const create = useCallback(async (name: string, color = '#2F5AF3'): Promise<string> => {
    const now = new Date().toISOString();
    const id = generateId();
    await saveTemplateCollection({
      id,
      tenantId,
      name,
      description: '',
      icon: 'albums',
      color,
      source: 'custom',
      position: Date.now(),
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });
    return id;
  }, [tenantId]);

  return { create };
};

export const useRenameTemplateCollection = () => {
  const { tenantId } = useTenantContext();

  const rename = useCallback(async (id: string, newName: string): Promise<void> => {
    const { getTemplateCollection } = await import('../services/database');
    const existing = await getTemplateCollection(id);
    if (!existing) return;
    await saveTemplateCollection({ ...existing, name: newName, updatedAt: new Date().toISOString() });
  }, [tenantId]);

  return { rename };
};

export const useDeleteTemplateCollection = () => {
  const deleteCollection = useCallback(async (id: string): Promise<void> => {
    await deleteTemplateCollection(id);
  }, []);

  return { deleteCollection };
};

export const useTemplateCollectionCount = (collectionId: string) => {
  const { tenantId } = useTenantContext();
  const [count, setCount] = useState(0);

  useEffect(() => {
    getTemplateCollectionCount(tenantId, collectionId)
      .then(setCount)
      .catch(() => setCount(0));
  }, [tenantId, collectionId]);

  return count;
};
