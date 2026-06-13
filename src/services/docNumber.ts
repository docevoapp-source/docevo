import { supabase } from './supabase';
import { SUPABASE_URL } from '../config/env';

export const claimDocNumber = async (docType: string): Promise<string> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const response = await fetch(
    `${SUPABASE_URL}/functions/v1/claim-doc-number`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ doc_type: docType }),
    },
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({})) as Record<string, unknown>;
    throw new Error((err['error'] as string) ?? `Claim number failed: ${response.status}`);
  }

  const result = await response.json() as Record<string, unknown>;
  return result['doc_number'] as string;
};
