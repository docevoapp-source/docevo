import { createServiceClient } from "./supabase";
import { compare } from "bcryptjs";
import type { ShareLinkRow, DocumentRow, TenantRow } from "./types";

export type ShareResult =
  | { status: "not_found" }
  | { status: "expired" }
  | { status: "password_required"; token: string }
  | { status: "wrong_password"; token: string }
  | { status: "ok"; document: DocumentRow; tenant: TenantRow; shareLink: ShareLinkRow };

export async function fetchShareData(
  token: string,
  password?: string
): Promise<ShareResult> {
  const db = createServiceClient();

  const { data: link, error } = await db
    .from("share_links")
    .select("*")
    .eq("token", token)
    .limit(1)
    .single();

  if (error || !link) {
    return { status: "not_found" };
  }

  const shareLink = link as ShareLinkRow;

  if (shareLink.expires_at && new Date(shareLink.expires_at) < new Date()) {
    return { status: "expired" };
  }

  if (shareLink.password_hash) {
    if (!password) {
      return { status: "password_required", token };
    }

    const bcryptMatch = await verifyPassword(password, shareLink.password_hash);
    if (!bcryptMatch) {
      return { status: "wrong_password", token };
    }
  }

  const { data: doc, error: docError } = await db
    .from("documents")
    .select("id, tenant_id, template_name, doc_type, doc_number, client_name, status, theme_json, sections_json, created_at, updated_at")
    .eq("id", shareLink.document_id)
    .limit(1)
    .single();

  if (docError || !doc) {
    return { status: "not_found" };
  }

  const { data: tenant } = await db
    .from("tenants")
    .select("id, name, owner_name, email, phone, city, logo_url")
    .eq("id", shareLink.tenant_id)
    .limit(1)
    .single();

  await db
    .from("share_links")
    .update({ view_count: shareLink.view_count + 1 })
    .eq("id", shareLink.id);

  return {
    status: "ok",
    document: doc as DocumentRow,
    tenant: (tenant ?? { id: shareLink.tenant_id, name: "Business" }) as TenantRow,
    shareLink,
  };
}

async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return compare(plain, hash);
}
