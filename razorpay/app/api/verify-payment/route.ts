import { NextResponse } from "next/server";

import {
  getRazorpay,
  isMockMode,
  isMockOrderId,
  resolveOrderPayment,
  verifyPaymentSignature,
} from "@/lib/razorpay-server";

export const runtime = "nodejs";

interface VerifyBody {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

/**
 * Verifies a completed Razorpay checkout server-side.
 *  1. Confirms the signature (HMAC) — never trust the client.
 *  2. Captures the payment if it is only authorized.
 * Returns the authoritative payment details.
 */
export async function POST(request: Request) {
  let body: VerifyBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const orderId = body.razorpay_order_id;
  const paymentId = body.razorpay_payment_id;
  const signature = body.razorpay_signature;

  // ── MOCK MODE ──────────────────────────────────────────────
  if (isMockMode() || isMockOrderId(orderId)) {
    const paise = Number(orderId?.split("_").pop()) || 0;
    return NextResponse.json({
      verified: true,
      captured: true,
      paymentId: paymentId ?? `pay_mock_${(orderId ?? "").slice(-8)}`,
      orderId,
      amount: paise,
      currency: "INR",
      mock: true,
    });
  }

  if (!orderId || !paymentId || !signature) {
    return NextResponse.json(
      { verified: false, error: "Missing payment fields" },
      { status: 400 },
    );
  }

  // 1. Signature check — fail closed.
  if (!verifyPaymentSignature(orderId, paymentId, signature)) {
    return NextResponse.json(
      { verified: false, error: "Signature verification failed" },
      { status: 400 },
    );
  }

  // 2. Fetch + capture so funds are actually settled.
  try {
    const instance = getRazorpay();
    const payment = await instance.payments.fetch(paymentId);

    let status: string = payment.status;
    let captured = status === "captured";

    if (status === "authorized") {
      const resolved = await resolveOrderPayment(orderId);
      status = resolved.status ?? status;
      captured = resolved.captured ?? captured;
    }

    return NextResponse.json({
      verified: true,
      captured,
      status,
      paymentId,
      orderId,
      amount: Number(payment.amount),
      currency: payment.currency,
      mock: false,
    });
  } catch (error) {
    // Signature was valid, so the payment is genuine even if capture/fetch
    // had a transient failure. Treat as verified; capture is reconciled by
    // the webhook / order-status endpoint.
    // eslint-disable-next-line no-console
    console.error("verify-payment: capture/fetch failed", error);
    return NextResponse.json({
      verified: true,
      captured: false,
      status: "authorized",
      paymentId,
      orderId,
      mock: false,
    });
  }
}
