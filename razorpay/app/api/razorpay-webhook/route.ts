import { NextResponse } from "next/server";

import { verifyWebhookSignature } from "@/lib/razorpay-server";

export const runtime = "nodejs";

/**
 * Razorpay webhook receiver — the *authoritative*, browser-independent source
 * of truth for payment outcomes. Configure it in the Razorpay dashboard:
 *   Settings → Webhooks → Add New Webhook
 *   URL:    https://your-domain/api/razorpay-webhook
 *   Secret: same value as RAZORPAY_WEBHOOK_SECRET
 *   Events: payment.captured, payment.failed, order.paid
 *
 * Razorpay signs the raw body with the webhook secret; we MUST read the raw
 * text (not the parsed JSON) to verify the signature.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 },
    );
  }

  let event: { event?: string; payload?: Record<string, unknown> };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Handle the events you care about. In a full system this is where you would
  // update your database, send confirmation SMS/email server-side, etc.
  switch (event.event) {
    case "payment.captured":
    case "order.paid":
      // eslint-disable-next-line no-console
      console.info(`[WEBHOOK] payment success: ${event.event}`);
      break;
    case "payment.failed":
      // eslint-disable-next-line no-console
      console.warn(`[WEBHOOK] payment failed`);
      break;
    default:
      // eslint-disable-next-line no-console
      console.info(`[WEBHOOK] received: ${event.event}`);
  }

  // Always 200 on a valid signature so Razorpay stops retrying.
  return NextResponse.json({ received: true });
}
