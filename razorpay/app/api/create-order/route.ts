import { NextResponse } from "next/server";

import { getRazorpay, isMockMode } from "@/lib/razorpay-server";

export const runtime = "nodejs";

interface CreateOrderBody {
  amount?: number; // in rupees
  receipt?: string;
}

export async function POST(request: Request) {
  let body: CreateOrderBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const amountRupees = Number(body.amount);
  if (!amountRupees || amountRupees <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const amountPaise = Math.round(amountRupees * 100);
  const receipt = (body.receipt ?? `rcpt_${amountRupees}`).slice(0, 40);

  // ── MOCK MODE ──────────────────────────────────────────────
  // No real keys → return a synthetic order so the flow stays testable.
  // The trailing "_<paise>" lets the mock status/verify endpoints recover
  // the amount without any server-side storage.
  if (isMockMode()) {
    const mockId = `order_mock_${receipt}_${amountPaise}`;
    return NextResponse.json({
      orderId: mockId,
      amount: amountPaise,
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY ?? "rzp_test_mock",
      mock: true,
    });
  }

  // ── LIVE MODE ──────────────────────────────────────────────
  try {
    const order = await getRazorpay().orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: { source: "medicare-appointment" },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
      mock: false,
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Razorpay order creation failed:", error);
    return NextResponse.json(
      { error: "Failed to create payment order" },
      { status: 502 },
    );
  }
}
