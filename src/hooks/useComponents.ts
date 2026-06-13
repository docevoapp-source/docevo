import { useCallback, useEffect, useState } from 'react';
import type { ComponentType, ComponentPreset, BlockStyleOverrides, ComponentCategory } from '../types';
import {
  getComponentTypes,
  getComponentType,
  getComponentPresets,
  getComponentPreset,
  saveComponentPreset,
  deleteComponentPreset,
  generateId,
} from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useComponentTypes = (category?: ComponentCategory) => {
  const [types, setTypes] = useState<ComponentType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getComponentTypes(category)
      .then(setTypes)
      .catch(() => setTypes([]))
      .finally(() => setLoading(false));
  }, [category]);

  const grouped = types.reduce<Record<string, ComponentType[]>>((acc, t) => {
    const key = t.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  return { types, grouped, loading };
};

export const useComponentPresets = (componentTypeId: string) => {
  const { tenantId } = useTenantContext();
  const [presets, setPresets] = useState<ComponentPreset[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(() => {
    setLoading(true);
    getComponentPresets(componentTypeId, tenantId)
      .then(setPresets)
      .catch(() => setPresets([]))
      .finally(() => setLoading(false));
  }, [componentTypeId, tenantId]);

  useEffect(() => { fetch(); }, [fetch]);

  const systemPresets = presets.filter((p) => p.tenantId === null);
  const customPresets = presets.filter((p) => p.tenantId !== null);

  return { presets, systemPresets, customPresets, loading, refresh: fetch };
};

export const useSaveCustomPreset = () => {
  const { tenantId } = useTenantContext();

  const save = useCallback(async (
    componentTypeId: string,
    name: string,
    layout: string,
    style: BlockStyleOverrides,
    options: Record<string, unknown>,
    description?: string
  ): Promise<string> => {
    const now = new Date().toISOString();
    const id = generateId();
    const preset: ComponentPreset = {
      id,
      componentTypeId,
      tenantId,
      name,
      description: description ?? '',
      layout,
      styleJson: style,
      optionsJson: options,
      thumbnailUri: null,
      isDefault: false,
      sortOrder: 100,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await saveComponentPreset(preset);
    return id;
  }, [tenantId]);

  return { save };
};

export const useDeleteCustomPreset = () => {
  const remove = useCallback(async (id: string): Promise<void> => {
    await deleteComponentPreset(id);
  }, []);

  return { remove };
};

export const resolveBlockStyle = async (
  presetId: string | undefined,
  styleOverrides: BlockStyleOverrides | undefined
): Promise<BlockStyleOverrides> => {
  let base: BlockStyleOverrides = {};

  if (presetId) {
    const preset = await getComponentPreset(presetId);
    if (preset) {
      base = { ...preset.styleJson };
    }
  }

  if (styleOverrides) {
    return { ...base, ...styleOverrides };
  }

  return base;
};
