// =============================================================
// generate-share-link  —  Supabase Edge Function
// =============================================================
// Creates a public share link for a document. Returns a URL
// with a unique token that anyone can use to view the document
// (no auth required). Optionally supports password protection
// and expiry.
//
// POST /functions/v1/generate-share-link
// Body: { document_id, expires_in_hours?, password? }
// =============================================================

import { handleCors } from "../_shared/cors.ts";
import { createServiceClient } from "../_shared/supabase.ts";
import { getAuthUser } from "../_shared/auth.ts";
import { jsonResponse, errorResponse } from "../_shared/response.ts";
import * as bcrypt from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";

// ── Request schema ──────────────────────────────────────────

interface ShareLinkRequest {
  document_id: string;
  expires_in_hours?: number;
  password?: string;
}

// ── Helpers ─────────────────────────────────────────────────

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUUID(value: string): boolean {
  return UUID_RE.test(value);
}

// ── Handler ─────────────────────────────────────────────────

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    // ── Auth ────────────────────────────────────────────────
    const { tenantId } = await getAuthUser(req);

    // ── Parse body ─────────────────────────────────────────
    const body: ShareLinkRequest = await req.json();

    if (!body.document_id || typeof body.document_id !== "string") {
      return errorResponse("document_id is required");
    }

    if (!isValidUUID(body.document_id)) {
      return errorResponse("document_id must be a valid UUID");
    }

    if (
      body.expires_in_hours !== undefined &&
      (typeof body.expires_in_hours !== "number" || body.expires_in_hours <= 0)
    ) {
      return errorResponse("expires_in_hours must be a positive number");
    }

    if (
      body.password !== undefined &&
      (typeof body.password !== "string" || body.password.length === 0)
    ) {
      return errorResponse("password must be a non-empty string");
    }

    // ── Verify document ownership ──────────────────────────
    const db = createServiceClient();

    const { data: doc, error: docError } = await db
      .from("documents")
      .select("id")
      .eq("id", body.document_id)
      .eq("tenant_id", tenantId)
      .limit(1)
      .single();

    if (docError || !doc) {
      return errorResponse("Document not found or access denied", 404);
    }

    // ── Compute optional fields ────────────────────────────
    const expiresAt = body.expires_in_hours
      ? new Date(Date.now() + body.expires_in_hours * 60 * 60 * 1000).toISOString()
      : null;

    const passwordHash = body.password
      ? await bcrypt.hash(body.password)
      : null;

    // ── Insert share link ──────────────────────────────────
    // Postgres generates the token via gen_random_bytes(24).
    const { data: link, error: insertError } = await db
      .from("share_links")
      .insert({
        tenant_id: tenantId,
        document_id: body.document_id,
        expires_at: expiresAt,
        password_hash: passwordHash,
      })
      .select("id, token, expires_at")
      .single();

    if (insertError || !link) {
      throw new Error(
        `Failed to create share link: ${insertError?.message ?? "unknown error"}`
      );
    }

    // ── Build public URL ───────────────────────────────────
    const baseUrl =
      Deno.env.get("PUBLIC_SHARE_URL") ??
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/share`;

    const url = `${baseUrl}/${link.token}`;

    // ── Response ───────────────────────────────────────────
    return jsonResponse({
      share_link: {
        id: link.id,
        token: link.token,
        url,
        expires_at: link.expires_at,
        has_password: passwordHash !== null,
      },
    });
  } catch (err) {
    console.error("generate-share-link error:", err);
    const message =
      err instanceof Error ? err.message : "Internal server error";
    const status =
      message.includes("Missing Authorization") ||
      message.includes("Invalid or expired") ||
      message.includes("not a member")
        ? 401
        : 500;
    return errorResponse(message, status);
  }
});
