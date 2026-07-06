import "server-only";

import crypto from "crypto";
import Razorpay from "razorpay";

// ──────────────────────────────────────────────────────────────
// Server-only Razorpay helpers. Never import this from client code.
// ──────────────────────────────────────────────────────────────

export function isPlaceholder(value?: string): boolean {
  if (!value) return true;
  const v = value.trim();
  return v === "" || v.includes("xxxx");
}

/** True when keys are missing/placeholder → run the app in mock mode. */
export function isMockMode(): boolean {
  return (
    isPlaceholder(process.env.NEXT_PUBLIC_RAZORPAY_KEY) ||
    isPlaceholder(process.env.RAZORPAY_SECRET)
  );
}

export function isMockOrderId(orderId?: string | null): boolean {
  return !!orderId && orderId.startsWith("order_mock_");
}

let cached: Razorpay | null = null;

/** Singleton Razorpay instance. Throws if keys are not configured. */
export function getRazorpay(): Razorpay {
  const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY;
  const key_secret = process.env.RAZORPAY_SECRET;
  if (isPlaceholder(key_id) || isPlaceholder(key_secret)) {
    throw new Error("Razorpay keys are not configured");
  }
  if (!cached) {
    cached = new Razorpay({ key_id: key_id!, key_secret: key_secret! });
  }
  return cached;
}

/**
 * Verify the checkout signature returned by Razorpay.
 * signature == HMAC_SHA256(order_id + "|" + payment_id, key_secret)
 */
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
): boolean {
  const secret = process.env.RAZORPAY_SECRET ?? "";
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(signature, "utf8"),
    );
  } catch {
    return false;
  }
}

/**
 * Verify a Razorpay webhook payload.
 * signature == HMAC_SHA256(rawBody, webhook_secret)
 */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string | null,
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (!secret || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(signature, "utf8"),
    );
  } catch {
    return false;
  }
}

export interface ResolvedPayment {
  paid: boolean;
  paymentId?: string;
  /** amount in paise */
  amount?: number;
  currency?: string;
  status?: string;
  captured?: boolean;
}

/**
 * Authoritative check: ask Razorpay for the payments on an order and, if a
 * payment is merely "authorized", capture it. Returns a normalised result.
 * This is the source of truth used by both the verify and status endpoints.
 */
export async function resolveOrderPayment(
  orderId: string,
): Promise<ResolvedPayment> {
  const instance = getRazorpay();
  const { items } = await instance.orders.fetchPayments(orderId);

  if (!items || items.length === 0) return { paid: false };

  // Prefer an already-captured payment; otherwise take an authorized one.
  const captured = items.find((p) => p.status === "captured");
  const authorized = items.find((p) => p.status === "authorized");
  const target = captured ?? authorized;
  if (!target) return { paid: false };

  let finalStatus = target.status;

  // Capture authorized-but-not-captured payments so funds are actually settled
  // (otherwise Razorpay auto-refunds the authorization after a few days).
  if (target.status === "authorized") {
    try {
      const cap = await instance.payments.capture(
        target.id,
        Number(target.amount),
        target.currency,
      );
      finalStatus = cap.status;
    } catch {
      // Capture can fail if auto-capture already handled it; re-fetch.
      try {
        const refetched = await instance.payments.fetch(target.id);
        finalStatus = refetched.status;
      } catch {
        /* keep authorized */
      }
    }
  }

  return {
    paid: finalStatus === "captured" || finalStatus === "authorized",
    paymentId: target.id,
    amount: Number(target.amount),
    currency: target.currency,
    status: finalStatus,
    captured: finalStatus === "captured",
  };
}
