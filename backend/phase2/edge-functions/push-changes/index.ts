// =============================================================
// push-changes  —  Supabase Edge Function
// =============================================================
// Receives an array of row changes from the mobile client and
// upserts them into Postgres. Handles conflict detection:
//
//   - documents.sections_json  →  NEVER auto-merge; return conflict
//   - everything else          →  last-write-wins
//
// Uses the service-role client (bypasses RLS) but forces every
// row's tenant_id to match the caller's JWT tenant.
//
// POST /functions/v1/push-changes
// Body: { device_id, changes: [{ table, id, data, deleted_at? }] }
// =============================================================

import { handleCors } from "../_shared/cors.ts";
import { createServiceClient } from "../_shared/supabase.ts";
import { getAuthUser } from "../_shared/auth.ts";
import { jsonResponse, errorResponse } from "../_shared/response.ts";

// ── Synced tables ────────────────────────────────────────────

const SYNCED_TABLES = new Set([
  "documents",
  "templates",
  "folders",
  "clients",
  "term_sets",
  "notifications",
  "number_sequences",
]);

// ── Request schema ───────────────────────────────────────────

interface ChangeEntry {
  table: string;
  id: string;
  data: Record<string, unknown>;
  deleted_at?: string;
}

interface PushRequest {
  device_id: string;
  changes: ChangeEntry[];
}

interface Conflict {
  table: string;
  id: string;
  server_version: Record<string, unknown>;
  reason: "newer_on_server" | "document_conflict";
}

// ── Handler ──────────────────────────────────────────────────

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    // ── Auth ────────────────────────────────────────────────
    const { userId, tenantId } = await getAuthUser(req);

    // ── Parse body ─────────────────────────────────────────
    const body: PushRequest = await req.json();

    if (!body.device_id || typeof body.device_id !== "string") {
      return errorResponse("device_id is required");
    }
    if (!Array.isArray(body.changes) || body.changes.length === 0) {
      return errorResponse("changes array is required and must not be empty");
    }

    // ── Validate all tables first ──────────────────────────
    const invalidTables = body.changes
      .map((c) => c.table)
      .filter((t) => !SYNCED_TABLES.has(t));

    if (invalidTables.length > 0) {
      return errorResponse(
        `Invalid table(s): ${[...new Set(invalidTables)].join(", ")}. ` +
          `Allowed: ${[...SYNCED_TABLES].join(", ")}`
      );
    }

    // ── Process each change ────────────────────────────────
    const db = createServiceClient();
    let applied = 0;
    const conflicts: Conflict[] = [];

    for (const change of body.changes) {
      const result = await processChange(db, change, tenantId, userId);

      if (result.conflict) {
        conflicts.push(result.conflict);
      } else if (result.applied) {
        applied++;
      }
    }

    // ── Capture server timestamp ───────────────────────────
    const { data: serverTimestamp, error: tsError } = await db.rpc("now");
    if (tsError) {
      throw new Error(`Failed to get server timestamp: ${tsError.message}`);
    }

    // ── Update sync cursor ─────────────────────────────────
    const { error: cursorError } = await db.from("sync_cursors").upsert(
      {
        user_id: userId,
        device_id: body.device_id,
        last_pushed_at: serverTimestamp,
        updated_at: serverTimestamp,
      },
      { onConflict: "user_id,device_id" }
    );

    if (cursorError) {
      console.error("Failed to update sync cursor:", cursorError.message);
    }

    // ── Response ───────────────────────────────────────────
    return jsonResponse({
      applied,
      conflicts,
      timestamp: serverTimestamp,
    });
  } catch (err) {
    console.error("push-changes error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    const status =
      message.includes("Missing Authorization") ||
      message.includes("Invalid or expired") ||
      message.includes("not a member")
        ? 401
        : 500;
    return errorResponse(message, status);
  }
});

// ── Process a single change ──────────────────────────────────

interface ChangeResult {
  applied: boolean;
  conflict?: Conflict;
}

async function processChange(
  db: ReturnType<typeof createServiceClient>,
  change: ChangeEntry,
  tenantId: string,
  userId: string
): Promise<ChangeResult> {
  const { table, id, data, deleted_at } = change;

  // Force tenant_id — prevent cross-tenant writes
  const rowData = { ...data, tenant_id: tenantId };

  // For notifications, also enforce user_id
  if (table === "notifications") {
    rowData.user_id = userId;
  }

  // ── Fetch existing row to check for conflicts ──────────
  const { data: existingRow, error: fetchError } = await db
    .from(table)
    .select("*")
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Failed to fetch ${table}/${id}: ${fetchError.message}`);
  }

  // ── Soft-delete ────────────────────────────────────────
  if (deleted_at) {
    if (!existingRow) {
      // Row doesn't exist on server — insert as already deleted
      const { error } = await db.from(table).upsert(
        {
          ...rowData,
          id,
          deleted_at,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

      if (error) {
        throw new Error(`Failed to soft-delete ${table}/${id}: ${error.message}`);
      }
      return { applied: true };
    }

    // Row exists — update with soft-delete
    const { error } = await db
      .from(table)
      .update({
        deleted_at,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("tenant_id", tenantId);

    if (error) {
      throw new Error(`Failed to soft-delete ${table}/${id}: ${error.message}`);
    }
    return { applied: true };
  }

  // ── New row (no existing) → insert ─────────────────────
  if (!existingRow) {
    const { error } = await db.from(table).upsert(
      {
        ...rowData,
        id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      throw new Error(`Failed to insert ${table}/${id}: ${error.message}`);
    }
    return { applied: true };
  }

  // ── Existing row → check for conflicts ─────────────────
  const clientUpdatedAt = rowData.updated_at
    ? new Date(rowData.updated_at as string).getTime()
    : 0;
  const serverUpdatedAt = new Date(existingRow.updated_at).getTime();

  // Server has a newer version
  if (serverUpdatedAt > clientUpdatedAt) {
    // For documents, NEVER auto-merge sections_json — return conflict
    if (table === "documents") {
      return {
        applied: false,
        conflict: {
          table,
          id,
          server_version: existingRow,
          reason: "document_conflict",
        },
      };
    }

    // For all other tables: last-write-wins, server is newer → conflict
    // (client should update its local copy with the server version)
    return {
      applied: false,
      conflict: {
        table,
        id,
        server_version: existingRow,
        reason: "newer_on_server",
      },
    };
  }

  // ── Client is same age or newer → upsert ───────────────
  const { error } = await db.from(table).upsert(
    {
      ...rowData,
      id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Failed to upsert ${table}/${id}: ${error.message}`);
  }
  return { applied: true };
}
