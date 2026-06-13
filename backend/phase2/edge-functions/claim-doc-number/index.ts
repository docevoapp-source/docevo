// =============================================================
// claim-doc-number  —  Supabase Edge Function
// =============================================================
// Atomically claims the next document number for a given doc_type.
// Prevents duplicate numbers when multiple team members create
// documents simultaneously. Offline-created docs get "DRAFT-xxx"
// numbers; this function replaces them with real sequential
// numbers when the doc syncs.
//
// POST /functions/v1/claim-doc-number
// Body: { doc_type }
// =============================================================

import { handleCors } from "../_shared/cors.ts";
import { createServiceClient } from "../_shared/supabase.ts";
import { getAuthUser } from "../_shared/auth.ts";
import { jsonResponse, errorResponse } from "../_shared/response.ts";

// ── Allowed document types ──────────────────────────────────

const ALLOWED_DOC_TYPES = [
  "quotation",
  "invoice",
  "agreement",
  "receipt",
  "challan",
] as const;

type DocType = (typeof ALLOWED_DOC_TYPES)[number];

const ALLOWED_DOC_TYPE_SET: ReadonlySet<string> = new Set(ALLOWED_DOC_TYPES);

// ── Request schema ──────────────────────────────────────────

interface ClaimRequest {
  doc_type: string;
}

// ── Handler ─────────────────────────────────────────────────

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    // ── Auth ────────────────────────────────────────────────
    const { tenantId } = await getAuthUser(req);

    // ── Parse body ─────────────────────────────────────────
    const body: ClaimRequest = await req.json();

    if (!body.doc_type || typeof body.doc_type !== "string") {
      return errorResponse("doc_type is required");
    }

    const docType = body.doc_type.toLowerCase().trim();

    if (!ALLOWED_DOC_TYPE_SET.has(docType)) {
      return errorResponse(
        `Invalid doc_type "${body.doc_type}". Allowed: ${ALLOWED_DOC_TYPES.join(", ")}`
      );
    }

    // ── Claim number via Postgres function ─────────────────
    // The DB function `claim_doc_number` performs an atomic
    // SELECT FOR UPDATE + increment and returns the formatted
    // number (e.g. "INV-2026-007").
    const db = createServiceClient();

    const { data, error } = await db.rpc("claim_doc_number", {
      p_tenant_id: tenantId,
      p_doc_type: docType as DocType,
    });

    if (error) {
      throw new Error(`Failed to claim document number: ${error.message}`);
    }

    if (!data) {
      throw new Error("No document number returned from claim_doc_number");
    }

    // ── Response ───────────────────────────────────────────
    return jsonResponse({ doc_number: data });
  } catch (err) {
    console.error("claim-doc-number error:", err);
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
