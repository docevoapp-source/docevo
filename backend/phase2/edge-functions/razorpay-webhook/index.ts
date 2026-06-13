// =============================================================
// razorpay-webhook  —  Supabase Edge Function
// =============================================================
// Handles Razorpay payment webhook callbacks. Validates the
// webhook signature (HMAC-SHA256) and updates the tenant's
// subscription plan based on payment events.
//
// POST /functions/v1/razorpay-webhook
// No user auth — signature-verified webhook only.
// =============================================================

import { handleCors } from "../_shared/cors.ts";
import { createServiceClient } from "../_shared/supabase.ts";
import { jsonResponse, errorResponse } from "../_shared/response.ts";

// ── Razorpay payload types ─────────────────────────────────

interface RazorpaySubscriptionEntity {
  id: string;
  plan_id: string;
  customer_id: string;
  status: string;
  current_start: number;
  current_end: number;
  notes: { tenant_id: string };
}

interface RazorpayPaymentEntity {
  id: string;
  amount: number;
  currency: string;
  status: string;
  notes: { tenant_id: string };
}

interface RazorpayWebhookPayload {
  event: string;
  payload: {
    subscription?: { entity: RazorpaySubscriptionEntity };
    payment?: { entity: RazorpayPaymentEntity };
  };
}

type Plan = "trial" | "starter" | "pro" | "business";

// ── Signature verification ─────────────────────────────────

async function verifySignature(
  rawBody: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  const computed = Array.from(new Uint8Array(signed))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return computed === signature;
}

// ── Plan mapping ───────────────────────────────────────────

function resolvePlan(planId: string): Plan | null {
  const mapping: Record<string, Plan> = {};

  const starterPlanId = Deno.env.get("RAZORPAY_PLAN_STARTER");
  const proPlanId = Deno.env.get("RAZORPAY_PLAN_PRO");
  const businessPlanId = Deno.env.get("RAZORPAY_PLAN_BUSINESS");

  if (starterPlanId) mapping[starterPlanId] = "starter";
  if (proPlanId) mapping[proPlanId] = "pro";
  if (businessPlanId) mapping[businessPlanId] = "business";

  return mapping[planId] ?? null;
}

// ── Unix timestamp to ISO string ───────────────────────────

function unixToIso(ts: number): string {
  return new Date(ts * 1000).toISOString();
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

    // ── Read raw body for signature verification ─────────
    const rawBody = await req.text();

    // ── Verify webhook signature ─────────────────────────
    const signature = req.headers.get("X-Razorpay-Signature");
    if (!signature) {
      return errorResponse("Missing X-Razorpay-Signature header", 401);
    }

    const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
    if (!webhookSecret) {
      console.error("razorpay-webhook: RAZORPAY_WEBHOOK_SECRET not configured");
      return errorResponse("Webhook secret not configured", 500);
    }

    const isValid = await verifySignature(rawBody, signature, webhookSecret);
    if (!isValid) {
      console.warn("razorpay-webhook: Invalid signature");
      return errorResponse("Invalid webhook signature", 401);
    }

    // ── Parse payload ────────────────────────────────────
    const webhook: RazorpayWebhookPayload = JSON.parse(rawBody);
    const { event, payload } = webhook;

    console.log(`razorpay-webhook: Received event ${event}`);

    const db = createServiceClient();

    // ── Route by event type ──────────────────────────────
    switch (event) {
      case "subscription.activated": {
        const sub = payload.subscription?.entity;
        if (!sub) {
          return errorResponse("Missing subscription entity in payload");
        }

        const tenantId = sub.notes?.tenant_id;
        if (!tenantId) {
          return errorResponse("Missing tenant_id in subscription notes");
        }

        const plan = resolvePlan(sub.plan_id);
        if (!plan) {
          console.warn(
            `razorpay-webhook: Unknown plan_id "${sub.plan_id}", skipping`
          );
          return jsonResponse({ status: "skipped", reason: "unknown_plan_id" });
        }

        const { error } = await db
          .from("tenants")
          .update({
            plan,
            plan_expires_at: unixToIso(sub.current_end),
            razorpay_subscription_id: sub.id,
          })
          .eq("id", tenantId);

        if (error) {
          throw new Error(
            `Failed to update tenant on subscription.activated: ${error.message}`
          );
        }

        console.log(
          `razorpay-webhook: Tenant ${tenantId} activated plan "${plan}"`
        );
        return jsonResponse({ status: "ok", event, tenant_id: tenantId });
      }

      case "subscription.charged": {
        const sub = payload.subscription?.entity;
        if (!sub) {
          return errorResponse("Missing subscription entity in payload");
        }

        const tenantId = sub.notes?.tenant_id;
        if (!tenantId) {
          return errorResponse("Missing tenant_id in subscription notes");
        }

        const { error } = await db
          .from("tenants")
          .update({
            plan_expires_at: unixToIso(sub.current_end),
          })
          .eq("id", tenantId);

        if (error) {
          throw new Error(
            `Failed to update tenant on subscription.charged: ${error.message}`
          );
        }

        console.log(
          `razorpay-webhook: Tenant ${tenantId} subscription renewed until ${unixToIso(sub.current_end)}`
        );
        return jsonResponse({ status: "ok", event, tenant_id: tenantId });
      }

      case "subscription.cancelled": {
        const sub = payload.subscription?.entity;
        if (!sub) {
          return errorResponse("Missing subscription entity in payload");
        }

        const tenantId = sub.notes?.tenant_id;
        if (!tenantId) {
          return errorResponse("Missing tenant_id in subscription notes");
        }

        const { error } = await db
          .from("tenants")
          .update({ plan: "trial" })
          .eq("id", tenantId);

        if (error) {
          throw new Error(
            `Failed to downgrade tenant on subscription.cancelled: ${error.message}`
          );
        }

        console.log(
          `razorpay-webhook: Tenant ${tenantId} cancelled, downgraded to trial`
        );
        return jsonResponse({ status: "ok", event, tenant_id: tenantId });
      }

      case "payment.captured": {
        const payment = payload.payment?.entity;
        if (!payment) {
          return errorResponse("Missing payment entity in payload");
        }

        const tenantId = payment.notes?.tenant_id;
        if (!tenantId) {
          return errorResponse("Missing tenant_id in payment notes");
        }

        console.log(
          `razorpay-webhook: Payment ${payment.id} captured for tenant ${tenantId}: ${payment.currency} ${payment.amount / 100}`
        );

        // Find the tenant owner to send them a notification
        const { data: owner, error: ownerError } = await db
          .from("tenant_members")
          .select("user_id")
          .eq("tenant_id", tenantId)
          .eq("role", "owner")
          .limit(1)
          .single();

        if (ownerError || !owner) {
          console.warn(
            `razorpay-webhook: Could not find owner for tenant ${tenantId}, skipping notification`
          );
          return jsonResponse({ status: "ok", event, tenant_id: tenantId });
        }

        const amountFormatted = (payment.amount / 100).toLocaleString("en-IN");

        const { error: notifError } = await db.from("notifications").insert({
          tenant_id: tenantId,
          user_id: owner.user_id,
          type: "payment",
          title: "Payment received",
          body: `Your payment of ${payment.currency} ${amountFormatted} has been captured successfully.`,
          read: false,
        });

        if (notifError) {
          console.error(
            `razorpay-webhook: Failed to insert notification: ${notifError.message}`
          );
          // Don't fail the webhook for a notification error
        }

        return jsonResponse({ status: "ok", event, tenant_id: tenantId });
      }

      default: {
        // Acknowledge unknown events so Razorpay doesn't retry
        console.log(`razorpay-webhook: Ignoring unhandled event "${event}"`);
        return jsonResponse({ status: "ignored", event });
      }
    }
  } catch (err) {
    console.error("razorpay-webhook error:", err);
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return errorResponse(message, 500);
  }
});
