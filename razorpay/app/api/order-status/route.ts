import { NextResponse } from "next/server";

import {
  isMockMode,
  isMockOrderId,
  resolveOrderPayment,
} from "@/lib/razorpay-server";

export const runtime = "nodejs";

/**
 * Authoritative payment status for an order, queried directly from Razorpay.
 * Used to recover bookings where the browser success callback never fired
 * (common on mobile UPI app-switch flows). Also captures authorized payments.
 *
 * GET /api/order-status?order_id=order_xxx
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("order_id");

  if (!orderId) {
    return NextResponse.json({ error: "order_id is required" }, { status: 400 });
  }

  // ── MOCK MODE ──────────────────────────────────────────────
  if (isMockMode() || isMockOrderId(orderId)) {
    const paise = Number(orderId.split("_").pop()) || 0;
    return NextResponse.json({
      paid: true,
      paymentId: `pay_mock_${orderId.slice(-8)}`,
      amount: paise,
      currency: "INR",
      status: "captured",
      mock: true,
    });
  }

  try {
    const resolved = await resolveOrderPayment(orderId);
    return NextResponse.json({ ...resolved, mock: false });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("order-status: lookup failed", error);
    return NextResponse.json(
      { paid: false, error: "Could not fetch order status" },
      { status: 502 },
    );
  }
}
