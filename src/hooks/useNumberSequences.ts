import { useCallback, useEffect, useState } from 'react';
import type { NumberSequence } from '../types';
import { getNextNumber, getNumberSequence, saveNumberSequence, generateId } from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useNextNumber = (docType: string) => {
  const { tenantId } = useTenantContext();

  const getNext = useCallback(async (): Promise<string> => {
    return getNextNumber(tenantId, docType);
  }, [tenantId, docType]);

  return { getNext };
};

export const useNumberSequences = () => {
  const { tenantId } = useTenantContext();
  const [sequences, setSequences] = useState<NumberSequence[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const docTypes = ['quotation', 'agreement', 'invoice', 'receipt', 'checklist', 'challan', 'feedback'];
    Promise.all(docTypes.map((dt) => getNumberSequence(tenantId, dt)))
      .then((results) => setSequences(results.filter((r): r is NumberSequence => r !== null)))
      .catch(() => setSequences([]))
      .finally(() => setLoading(false));
  }, [tenantId]);

  const save = useCallback(async (seq: NumberSequence) => {
    await saveNumberSequence(seq);
    setSequences((prev) => {
      const idx = prev.findIndex((s) => s.id === seq.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = seq;
        return next;
      }
      return [...prev, seq];
    });
  }, []);

  const createSequence = useCallback(async (docType: string, prefix: string) => {
    const seq: NumberSequence = {
      id: generateId(),
      tenantId,
      docType: docType as NumberSequence['docType'],
      prefix,
      includeYear: true,
      nextNumber: 1,
      padding: 3,
    };
    await saveNumberSequence(seq);
    setSequences((prev) => [...prev, seq]);
    return seq;
  }, [tenantId]);

  return { sequences, loading, save, createSequence };
};
