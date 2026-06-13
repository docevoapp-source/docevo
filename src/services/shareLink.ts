import { supabase } from './supabase';
import { SUPABASE_URL } from '../config/env';

interface ShareLinkResult {
  shareUrl: string;
  token: string;
  expiresAt: string;
}

export const createShareLink = async (
  documentId: string,
  expiresInHours = 72,
  password?: string,
): Promise<ShareLinkResult> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const response = await fetch(
    `${SUPABASE_URL}/functions/v1/generate-share-link`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        document_id: documentId,
        expires_in_hours: expiresInHours,
        ...(password ? { password } : {}),
      }),
    },
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({})) as Record<string, unknown>;
    throw new Error((err['error'] as string) ?? `Share link failed: ${response.status}`);
  }

  const result = await response.json() as Record<string, unknown>;
  return {
    shareUrl: result['share_url'] as string,
    token: result['token'] as string,
    expiresAt: result['expires_at'] as string,
  };
};
