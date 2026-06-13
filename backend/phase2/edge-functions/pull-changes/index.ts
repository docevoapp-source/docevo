// =============================================================
// pull-changes  —  Supabase Edge Function
// =============================================================
// Returns all rows changed since the device's last sync cursor.
// Uses the service-role client (bypasses RLS) but validates
// tenant_id from the caller's JWT to enforce isolation.
//
// POST /functions/v1/pull-changes
// Body: { last_pulled_at, device_id, tables? }
// =============================================================

import { handleCors } from "../_shared/cors.ts";
import { createServiceClient } from "../_shared/supabase.ts";
import { getAuthUser } from "../_shared/auth.ts";
import { jsonResponse, errorResponse } from "../_shared/response.ts";

// ── Synced tables ────────────────────────────────────────────

const SYNCED_TABLES = [
  "documents",
  "templates",
  "folders",
  "clients",
  "term_sets",
  "notifications",
  "number_sequences",
] as const;

type SyncedTable = (typeof SYNCED_TABLES)[number];

const SYNCED_TABLE_SET: ReadonlySet<string> = new Set(SYNCED_TABLES);

// ── Request schema ───────────────────────────────────────────

interface PullRequest {
  last_pulled_at: string;
  device_id: string;
  tables?: string[];
}

// ── Handler ──────────────────────────────────────────────────

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    // ── Auth ────────────────────────────────────────────────
    const { userId, tenantId } = await getAuthUser(req);

    // ── Parse body ─────────────────────────────────────────
    const body: PullRequest = await req.json();

    if (!body.device_id || typeof body.device_id !== "string") {
      return errorResponse("device_id is required");
    }
    if (!body.last_pulled_at || typeof body.last_pulled_at !== "string") {
      return errorResponse("last_pulled_at is required");
    }

    const lastPulledAt = body.last_pulled_at;

    // Validate optional table filter
    const tablesToPull: SyncedTable[] = body.tables
      ? (body.tables.filter((t) => SYNCED_TABLE_SET.has(t)) as SyncedTable[])
      : [...SYNCED_TABLES];

    if (tablesToPull.length === 0) {
      return errorResponse("No valid synced tables specified");
    }

    // ── Capture server timestamp BEFORE querying ───────────
    // This becomes the new cursor — ensures no rows are
    // missed between the query and the cursor update.
    const db = createServiceClient();

    const { data: tsResult, error: tsError } = await db.rpc("now");
    if (tsError) {
      // Fallback: use a raw query via Postgres function
      throw new Error(`Failed to get server timestamp: ${tsError.message}`);
    }
    const serverTimestamp: string = tsResult;

    // ── Pull changes for each table ────────────────────────
    const changes: Record<string, unknown[]> = {};

    const pullPromises = tablesToPull.map(async (table) => {
      let query = db
        .from(table)
        .select("*")
        .eq("tenant_id", tenantId)
        .gt("updated_at", lastPulledAt)
        .order("updated_at", { ascending: true });

      // Notifications are also scoped to the requesting user
      if (table === "notifications") {
        query = query.eq("user_id", userId);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(`Failed to pull ${table}: ${error.message}`);
      }

      changes[table] = data ?? [];
    });

    await Promise.all(pullPromises);

    // ── Update sync cursor ─────────────────────────────────
    const { error: cursorError } = await db.from("sync_cursors").upsert(
      {
        user_id: userId,
        device_id: body.device_id,
        last_pulled_at: serverTimestamp,
        updated_at: serverTimestamp,
      },
      { onConflict: "user_id,device_id" }
    );

    if (cursorError) {
      // Non-fatal: log but still return data so the client
      // can use the timestamp to retry the cursor update.
      console.error("Failed to update sync cursor:", cursorError.message);
    }

    // ── Response ───────────────────────────────────────────
    return jsonResponse({
      changes,
      timestamp: serverTimestamp,
    });
  } catch (err) {
    console.error("pull-changes error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    const status = message.includes("Missing Authorization") ||
      message.includes("Invalid or expired") ||
      message.includes("not a member")
      ? 401
      : 500;
    return errorResponse(message, status);
  }
});
