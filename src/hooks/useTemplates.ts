import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { Template } from '../types';
import { getTemplates, getTemplate, saveTemplate, generateId } from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useTemplates = (collectionId?: string | null) => {
  const { tenantId } = useTenantContext();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    getTemplates(tenantId, collectionId)
      .then(setTemplates)
      .catch(() => setTemplates([]))
      .finally(() => setLoading(false));
  }, [tenantId, collectionId, refreshKey]);

  useEffect(() => { fetch(); }, [fetch]);

  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const myTemplates = templates.filter((t) => t.source === 'custom' || t.source === 'blank');
  const defaultTemplates = templates.filter((t) => t.source === 'default-fork');

  return { templates, myTemplates, defaultTemplates, loading, refresh };
};

export const useTemplate = (id: string | undefined) => {
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setTemplate(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getTemplate(id)
      .then(setTemplate)
      .catch(() => setTemplate(null))
      .finally(() => setLoading(false));
  }, [id]);

  return { template, loading };
};

export const useForkTemplate = () => {
  const { tenantId } = useTenantContext();

  const fork = useCallback(async (baseTemplateId: string): Promise<string> => {
    const base = await getTemplate(baseTemplateId);
    if (!base) throw new Error('Template not found');

    const now = new Date().toISOString();
    const newId = generateId();

    const forked: Template = {
      ...base,
      id: newId,
      tenantId,
      name: `${base.name} (Custom)`,
      source: 'custom',
      collectionId: base.collectionId,
      baseTemplateId: base.id,
      theme: JSON.parse(JSON.stringify(base.theme)),
      sections: JSON.parse(JSON.stringify(base.sections)),
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    await saveTemplate(forked);
    return newId;
  }, [tenantId]);

  return { fork };
};
