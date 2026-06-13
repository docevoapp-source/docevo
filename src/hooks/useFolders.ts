import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { Folder } from '../types';
import { getFolders, getFolder, saveFolder, deleteFolder, generateId, moveFolderTo, duplicateFolderToParent } from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useFolders = (parentId?: string | null) => {
  const { tenantId } = useTenantContext();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    getFolders(tenantId, parentId)
      .then(setFolders)
      .catch(() => setFolders([]))
      .finally(() => setLoading(false));
  }, [tenantId, parentId, refreshKey]);

  useEffect(() => { fetch(); }, [fetch]);

  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { folders, loading, refresh };
};

export const useFolder = (id: string | undefined) => {
  const [folder, setFolder] = useState<Folder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setFolder(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getFolder(id)
      .then(setFolder)
      .catch(() => setFolder(null))
      .finally(() => setLoading(false));
  }, [id]);

  return { folder, loading };
};

export const useCreateFolder = () => {
  const { tenantId } = useTenantContext();

  const create = useCallback(async (name: string, color: string = '#64748B', parentId?: string): Promise<string> => {
    const now = new Date().toISOString();
    const id = generateId();

    const folder: Folder = {
      id,
      tenantId,
      parentId: parentId ?? null,
      name,
      color,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    await saveFolder(folder);
    return id;
  }, [tenantId]);

  return { create };
};

export const useRenameFolder = () => {
  const rename = useCallback(async (id: string, newName: string) => {
    const folder = await getFolder(id);
    if (!folder) return;
    await saveFolder({ ...folder, name: newName, updatedAt: new Date().toISOString() });
  }, []);

  return { rename };
};

export const useDuplicateFolder = () => {
  const { tenantId } = useTenantContext();

  const duplicate = useCallback(async (sourceId: string): Promise<string | null> => {
    const source = await getFolder(sourceId);
    if (!source) return null;
    const now = new Date().toISOString();
    const id = generateId();

    const folder: Folder = {
      id,
      tenantId,
      parentId: source.parentId,
      name: `${source.name} (copy)`,
      color: source.color,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    await saveFolder(folder);
    return id;
  }, [tenantId]);

  return { duplicate };
};

export const useDeleteFolder = () => {
  const del = useCallback(async (id: string) => {
    await deleteFolder(id);
  }, []);

  return { deleteFolder: del };
};

export const useMoveFolder = () => {
  const move = useCallback(async (id: string, newParentId: string | null) => {
    await moveFolderTo(id, newParentId);
  }, []);
  return { move };
};

export const useCopyFolderTo = () => {
  const { tenantId } = useTenantContext();
  const copy = useCallback(async (sourceId: string, targetParentId: string | null): Promise<string | null> => {
    return duplicateFolderToParent(sourceId, targetParentId, tenantId);
  }, [tenantId]);
  return { copy };
};
