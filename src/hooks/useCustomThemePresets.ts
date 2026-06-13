import { useCallback, useEffect, useState } from 'react';
import type { CustomThemePreset, ThemeTokens } from '../types';
import {
  generateId,
  getCustomThemePresets,
  saveCustomThemePreset,
  deleteCustomThemePreset,
} from '../services/database';

export const useCustomThemePresets = (tenantId: string) => {
  const [presets, setPresets] = useState<CustomThemePreset[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const rows = await getCustomThemePresets(tenantId);
      setPresets(rows);
    } catch (error) {
      console.error('Failed to load custom theme presets:', error);
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addPreset = useCallback(
    async (name: string, tokens: ThemeTokens): Promise<CustomThemePreset> => {
      const now = new Date().toISOString();
      const preset: CustomThemePreset = {
        id: `ctp-${generateId()}`,
        tenantId,
        name,
        tokensJson: tokens,
        sortOrder: presets.length,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      await saveCustomThemePreset(preset);
      setPresets((prev) => [...prev, preset]);
      return preset;
    },
    [tenantId, presets.length],
  );

  const removePreset = useCallback(async (id: string) => {
    await deleteCustomThemePreset(id);
    setPresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { presets, loading, addPreset, removePreset, refresh };
};
