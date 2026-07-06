"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

import { useBookingStore } from "@/store/booking-store";
import { useFinalizeBooking } from "@/hooks/use-finalize-booking";

/**
 * Recovers "stranded" payments. On mobile (especially UPI), the app switches
 * to a banking app and the in-browser success handler frequently never fires —
 * money is debited but the booking is never confirmed in the UI.
 *
 * We persist the order id before opening checkout. On every app load this
 * component checks Razorpay (server-side, the source of truth) for any pending
 * order and, if it was actually paid, finalises the booking and routes the user
 * to the success page. Rendered once in the root layout.
 */
export function PaymentRecovery() {
  const finalize = useFinalizeBooking();
  const pathname = usePathname();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    // The success page runs its own confirmation; don't double-handle here.
    if (pathname?.startsWith("/success")) return;
    ran.current = true;

    const state = useBookingStore.getState();
    const pendingOrderId = state.pendingOrderId;

    // Nothing pending, or already confirmed → clean up and stop.
    if (!pendingOrderId) return;
    if (state.payment?.status === "success") {
      state.setPendingOrderId(null);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(
          `/api/order-status?order_id=${encodeURIComponent(pendingOrderId)}`,
        );
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !data.paid) return;

        toast.success("We found your completed payment — confirming booking.");
        await finalize({
          orderId: pendingOrderId,
          paymentId: data.paymentId ?? "unknown",
          amount: data.amount ? Number(data.amount) / 100 : state.getAmount(),
          currency: data.currency ?? "INR",
          status: "success",
          mock: !!data.mock,
        });
      } catch {
        // Network hiccup — leave the pending marker so we can retry next load.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [finalize, pathname]);

  return null;
}
