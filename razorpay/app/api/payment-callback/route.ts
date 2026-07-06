import { NextResponse } from "next/server";

import { verifyPaymentSignature } from "@/lib/razorpay-server";

export const runtime = "nodejs";

/**
 * Redirect-mode fallback. When the checkout is opened with `callback_url`
 * (recommended for reliable mobile/UPI flows over HTTPS), Razorpay POSTs the
 * result here instead of invoking the in-browser handler. We verify the
 * signature and redirect the browser to the success page, which then confirms
 * the order via /api/order-status before rendering.
 *
 * Enable by setting NEXT_PUBLIC_RAZORPAY_CALLBACK_URL to this route's public
 * HTTPS URL, e.g. https://your-domain/api/payment-callback
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const orderId = String(form.get("razorpay_order_id") ?? "");
  const paymentId = String(form.get("razorpay_payment_id") ?? "");
  const signature = String(form.get("razorpay_signature") ?? "");

  const origin = new URL(request.url).origin;

  const ok = verifyPaymentSignature(orderId, paymentId, signature);
  const target = ok
    ? `/success?order_id=${encodeURIComponent(orderId)}`
    : `/?payment=failed`;

  // 303 so the browser issues a GET to the redirect target.
  return NextResponse.redirect(new URL(target, origin), { status: 303 });
}
