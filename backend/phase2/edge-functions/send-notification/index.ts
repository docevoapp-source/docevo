// =============================================================
// send-notification  —  Supabase Edge Function
// =============================================================
// Sends notifications to users via multiple channels:
//   - in_app: inserts rows into the notifications table
//   - push:   sends via Expo Push Notifications API
//   - email:  sends via Resend API
//
// Called by other edge functions or database triggers using a
// service-to-service API key (not user auth).
//
// POST /functions/v1/send-notification
// Authorization: Bearer {SERVICE_API_KEY}
// =============================================================

import { handleCors } from "../_shared/cors.ts";
import { createServiceClient } from "../_shared/supabase.ts";
import { jsonResponse, errorResponse } from "../_shared/response.ts";

// ── Types ──────────────────────────────────────────────────

type NotificationType =
  | "info"
  | "success"
  | "warning"
  | "error"
  | "payment"
  | "system";

type Channel = "in_app" | "push" | "email";

interface SendNotificationRequest {
  tenant_id: string;
  user_id?: string;
  type: NotificationType;
  title: string;
  body: string;
  action_url?: string;
  channels: Channel[];
  email_subject?: string;
}

interface SendResult {
  in_app: number;
  push: number;
  email: number;
}

// ── Validation ─────────────────────────────────────────────

const VALID_TYPES: ReadonlySet<string> = new Set([
  "info",
  "success",
  "warning",
  "error",
  "payment",
  "system",
]);

const VALID_CHANNELS: ReadonlySet<string> = new Set([
  "in_app",
  "push",
  "email",
]);

function validateRequest(body: unknown): SendNotificationRequest {
  const b = body as Record<string, unknown>;

  if (!b.tenant_id || typeof b.tenant_id !== "string") {
    throw new Error("tenant_id is required");
  }
  if (b.user_id !== undefined && typeof b.user_id !== "string") {
    throw new Error("user_id must be a string");
  }
  if (!b.type || !VALID_TYPES.has(b.type as string)) {
    throw new Error(
      `type must be one of: ${[...VALID_TYPES].join(", ")}`
    );
  }
  if (!b.title || typeof b.title !== "string") {
    throw new Error("title is required");
  }
  if (!b.body || typeof b.body !== "string") {
    throw new Error("body is required");
  }
  if (!Array.isArray(b.channels) || b.channels.length === 0) {
    throw new Error("channels must be a non-empty array");
  }
  for (const ch of b.channels) {
    if (!VALID_CHANNELS.has(ch as string)) {
      throw new Error(
        `Invalid channel "${ch}". Allowed: ${[...VALID_CHANNELS].join(", ")}`
      );
    }
  }

  return b as unknown as SendNotificationRequest;
}

// ── Resolve target users ───────────────────────────────────

interface TargetUser {
  user_id: string;
  email?: string;
  expo_push_token?: string;
}

async function resolveTargetUsers(
  db: ReturnType<typeof createServiceClient>,
  tenantId: string,
  userId?: string
): Promise<TargetUser[]> {
  if (userId) {
    // Single user — fetch their details directly
    const { data, error } = await db
      .from("users")
      .select("id, email, expo_push_token")
      .eq("id", userId)
      .limit(1)
      .single();

    if (error || !data) {
      console.warn(
        `send-notification: Could not find user ${userId}: ${error?.message}`
      );
      return [];
    }

    return [
      {
        user_id: data.id,
        email: data.email ?? undefined,
        expo_push_token: data.expo_push_token ?? undefined,
      },
    ];
  }

  // All tenant members
  const { data: members, error: membersError } = await db
    .from("tenant_members")
    .select("user_id")
    .eq("tenant_id", tenantId);

  if (membersError || !members || members.length === 0) {
    console.warn(
      `send-notification: No members found for tenant ${tenantId}`
    );
    return [];
  }

  const userIds = members.map((m: { user_id: string }) => m.user_id);

  const { data: users, error: usersError } = await db
    .from("users")
    .select("id, email, expo_push_token")
    .in("id", userIds);

  if (usersError || !users) {
    console.warn(
      `send-notification: Could not fetch users: ${usersError?.message}`
    );
    return [];
  }

  return users.map(
    (u: { id: string; email?: string; expo_push_token?: string }) => ({
      user_id: u.id,
      email: u.email ?? undefined,
      expo_push_token: u.expo_push_token ?? undefined,
    })
  );
}

// ── Channel: in_app ────────────────────────────────────────

async function sendInApp(
  db: ReturnType<typeof createServiceClient>,
  users: TargetUser[],
  req: SendNotificationRequest
): Promise<number> {
  if (users.length === 0) return 0;

  const rows = users.map((u) => ({
    tenant_id: req.tenant_id,
    user_id: u.user_id,
    type: req.type,
    title: req.title,
    body: req.body,
    action_url: req.action_url ?? null,
    read: false,
  }));

  const { error } = await db.from("notifications").insert(rows);

  if (error) {
    console.error(`send-notification [in_app]: Insert failed: ${error.message}`);
    return 0;
  }

  return rows.length;
}

// ── Channel: push ──────────────────────────────────────────

async function sendPush(
  users: TargetUser[],
  req: SendNotificationRequest
): Promise<number> {
  const pushTargets = users.filter(
    (u) => u.expo_push_token && u.expo_push_token.startsWith("ExponentPushToken[")
  );

  if (pushTargets.length === 0) {
    console.log("send-notification [push]: No users with valid Expo push tokens");
    return 0;
  }

  const messages = pushTargets.map((u) => ({
    to: u.expo_push_token!,
    title: req.title,
    body: req.body,
    data: { action_url: req.action_url ?? null },
  }));

  try {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(messages),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(
        `send-notification [push]: Expo API returned ${response.status}: ${text}`
      );
      return 0;
    }

    return messages.length;
  } catch (err) {
    console.error(
      `send-notification [push]: Failed to call Expo API: ${err instanceof Error ? err.message : err}`
    );
    return 0;
  }
}

// ── Channel: email ─────────────────────────────────────────

async function sendEmail(
  users: TargetUser[],
  req: SendNotificationRequest
): Promise<number> {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    console.warn(
      "send-notification [email]: RESEND_API_KEY not configured, skipping email channel"
    );
    return 0;
  }

  const emailTargets = users.filter((u) => u.email);
  if (emailTargets.length === 0) {
    console.log("send-notification [email]: No users with email addresses");
    return 0;
  }

  const subject = req.email_subject || req.title;
  const html = buildEmailHtml(req.title, req.body, req.action_url);

  let sent = 0;

  for (const user of emailTargets) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "Docevo <notifications@docevo.app>",
          to: [user.email!],
          subject,
          html,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error(
          `send-notification [email]: Resend API returned ${response.status} for ${user.email}: ${text}`
        );
        continue;
      }

      sent++;
    } catch (err) {
      console.error(
        `send-notification [email]: Failed to send to ${user.email}: ${err instanceof Error ? err.message : err}`
      );
    }
  }

  return sent;
}

function buildEmailHtml(
  title: string,
  body: string,
  actionUrl?: string
): string {
  const escTitle = escapeHtml(title);
  const escBody = escapeHtml(body);

  let actionButton = "";
  if (actionUrl) {
    actionButton = `
      <p style="margin-top:24px;">
        <a href="${escapeHtml(actionUrl)}"
           style="display:inline-block;padding:12px 24px;background:#003FD7;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">
          Open in Docevo
        </a>
      </p>`;
  }

  return `
    <div style="font-family:'Plus Jakarta Sans',system-ui,sans-serif;max-width:560px;margin:0 auto;padding:32px;color:#191C1E;">
      <h2 style="margin:0 0 16px;color:#003FD7;">${escTitle}</h2>
      <p style="margin:0;font-size:16px;line-height:1.6;color:#434655;">${escBody}</p>
      ${actionButton}
      <hr style="margin:32px 0;border:none;border-top:1px solid #E2E8F0;" />
      <p style="margin:0;font-size:13px;color:#64748B;">
        This notification was sent by Docevo. You can manage your notification preferences in the app.
      </p>
    </div>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ── Handler ────────────────────────────────────────────────

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    // ── Validate method ──────────────────────────────────
    if (req.method !== "POST") {
      return errorResponse("Method not allowed", 405);
    }

    // ── Service-to-service auth ──────────────────────────
    const serviceApiKey = Deno.env.get("SERVICE_API_KEY");
    if (!serviceApiKey) {
      console.error("send-notification: SERVICE_API_KEY not configured");
      return errorResponse("Service not configured", 500);
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader || authHeader !== `Bearer ${serviceApiKey}`) {
      return errorResponse("Unauthorized", 401);
    }

    // ── Parse and validate body ──────────────────────────
    const body = await req.json();
    const request = validateRequest(body);

    // ── Resolve target users ─────────────────────────────
    const db = createServiceClient();
    const users = await resolveTargetUsers(db, request.tenant_id, request.user_id);

    if (users.length === 0) {
      console.warn(
        `send-notification: No target users found for tenant ${request.tenant_id}`
      );
      return jsonResponse({ sent: { in_app: 0, push: 0, email: 0 } });
    }

    // ── Dispatch to channels ─────────────────────────────
    const result: SendResult = { in_app: 0, push: 0, email: 0 };
    const channelSet = new Set(request.channels);

    const promises: Promise<void>[] = [];

    if (channelSet.has("in_app")) {
      promises.push(
        sendInApp(db, users, request).then((n) => {
          result.in_app = n;
        })
      );
    }

    if (channelSet.has("push")) {
      promises.push(
        sendPush(users, request).then((n) => {
          result.push = n;
        })
      );
    }

    if (channelSet.has("email")) {
      promises.push(
        sendEmail(users, request).then((n) => {
          result.email = n;
        })
      );
    }

    await Promise.all(promises);

    console.log(
      `send-notification: Sent to tenant ${request.tenant_id} — in_app:${result.in_app} push:${result.push} email:${result.email}`
    );

    return jsonResponse({ sent: result });
  } catch (err) {
    console.error("send-notification error:", err);
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return errorResponse(message, 500);
  }
});
