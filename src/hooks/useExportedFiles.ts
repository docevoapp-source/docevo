import { useCallback, useEffect, useState } from 'react';
import type { ExportedFile } from '../types';
import { getExportedFiles } from '../services/database';

export const useExportedFiles = (documentId: string | undefined) => {
  const [exports, setExports] = useState<ExportedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!documentId) {
      setExports([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    getExportedFiles(documentId)
      .then(setExports)
      .catch(() => setExports([]))
      .finally(() => setLoading(false));
  }, [documentId, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return { exports, loading, refresh };
};
