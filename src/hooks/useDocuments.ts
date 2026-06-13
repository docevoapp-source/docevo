import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { Document as AppDocument, Template } from '../types';
import {
  getDocuments,
  getDocument,
  getRecentDocuments,
  getDocumentStats,
  saveDocument,
  deleteDocument,
  getTemplate,
  generateId,
  moveDocumentTo,
  duplicateDocumentToFolder,
  renameDocument as renameDocumentDb,
} from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useDocuments = (folderId?: string | null) => {
  const { tenantId } = useTenantContext();
  const [documents, setDocuments] = useState<AppDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    getDocuments(tenantId, folderId)
      .then(setDocuments)
      .catch(() => setDocuments([]))
      .finally(() => setLoading(false));
  }, [tenantId, folderId, refreshKey]);

  useEffect(() => { fetch(); }, [fetch]);

  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { documents, loading, refresh };
};

export const useDocument = (id: string | undefined) => {
  const [document, setDocument] = useState<AppDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!id) {
      setDocument(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getDocument(id)
      .then(setDocument)
      .catch(() => setDocument(null))
      .finally(() => setLoading(false));
  }, [id, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { document, loading, refresh };
};

export const useRecentDocuments = (limit: number = 5) => {
  const { tenantId } = useTenantContext();
  const [documents, setDocuments] = useState<AppDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    getRecentDocuments(tenantId, limit)
      .then(setDocuments)
      .catch(() => setDocuments([]))
      .finally(() => setLoading(false));
  }, [tenantId, limit, refreshKey]);

  useEffect(() => { fetch(); }, [fetch]);

  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { documents, loading, refresh };
};

export const useDocumentStats = () => {
  const { tenantId } = useTenantContext();
  const [stats, setStats] = useState({ total: 0, drafts: 0, shared: 0, invoicedAmount: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    getDocumentStats(tenantId)
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tenantId, refreshKey]);

  useEffect(() => { fetch(); }, [fetch]);

  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { stats, loading, refresh };
};

export const useCreateDocument = () => {
  const { tenantId } = useTenantContext();

  const create = useCallback(async (templateId: string, folderId?: string): Promise<string> => {
    const template = await getTemplate(templateId);
    if (!template) throw new Error('Template not found');

    const now = new Date().toISOString();
    const docId = generateId();

    const doc: AppDocument = {
      id: docId,
      tenantId,
      folderId: folderId ?? null,
      templateId: template.id,
      templateName: template.name,
      docType: template.docType,
      docNumber: null,
      clientName: null,
      status: 'draft',
      theme: JSON.parse(JSON.stringify(template.theme)),
      sections: JSON.parse(JSON.stringify(template.sections)),
      totalAmount: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    await saveDocument(doc);
    return docId;
  }, [tenantId]);

  return { create };
};

export const useDeleteDocument = () => {
  const del = useCallback(async (id: string) => {
    await deleteDocument(id);
  }, []);

  return { deleteDoc: del };
};

export const useMoveDocument = () => {
  const move = useCallback(async (id: string, newFolderId: string | null) => {
    await moveDocumentTo(id, newFolderId);
  }, []);
  return { move };
};

export const useDuplicateDocument = () => {
  const dup = useCallback(async (sourceId: string, targetFolderId: string | null): Promise<string | null> => {
    return duplicateDocumentToFolder(sourceId, targetFolderId);
  }, []);
  return { duplicate: dup };
};

export const useRenameDocument = () => {
  const rename = useCallback(async (id: string, newName: string) => {
    await renameDocumentDb(id, newName);
  }, []);
  return { rename };
};
