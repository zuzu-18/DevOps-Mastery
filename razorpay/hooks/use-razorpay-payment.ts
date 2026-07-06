"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { openRazorpayCheckout } from "@/lib/razorpay";
import { useBookingStore } from "@/store/booking-store";
import { useFinalizeBooking } from "@/hooks/use-finalize-booking";
import { HOSPITAL_NAME } from "@/lib/constants";
import type {
  RazorpayCheckoutResponse,
  RazorpayOrderResponse,
} from "@/types";

export function useRazorpayPayment() {
  const [processing, setProcessing] = useState(false);
  const finalize = useFinalizeBooking();
  const store = useBookingStore;

  /** Confirm a checkout result with the server before trusting it. */
  const verifyAndFinalize = useCallback(
    async (
      resp: RazorpayCheckoutResponse,
      fallbackAmountRupees: number,
    ): Promise<boolean> => {
      const res = await fetch("/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: resp.razorpay_order_id,
          razorpay_payment_id: resp.razorpay_payment_id,
          razorpay_signature: resp.razorpay_signature,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.verified) {
        toast.error("Payment could not be verified. No booking was confirmed.");
        return false;
      }

      await finalize({
        orderId: data.orderId ?? resp.razorpay_order_id,
        paymentId: data.paymentId ?? resp.razorpay_payment_id,
        signature: resp.razorpay_signature,
        amount: data.amount ? Number(data.amount) / 100 : fallbackAmountRupees,
        currency: data.currency ?? "INR",
        status: "success",
        mock: !!data.mock,
      });
      return true;
    },
    [finalize],
  );

  const startPayment = useCallback(async () => {
    const state = store.getState();
    const amount = state.getAmount();
    const doctor = state.doctor;
    if (!doctor || amount <= 0) {
      toast.error("Missing booking details. Please restart the flow.");
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          receipt: state.tokenNumber ?? undefined,
        }),
      });
      if (!res.ok) throw new Error("Could not create payment order");
      const order: RazorpayOrderResponse = await res.json();

      // Persist the order id BEFORE opening checkout so a stranded payment
      // (e.g. mobile UPI app-switch that kills the tab) can be recovered.
      state.setPendingOrderId(order.orderId);

      // MOCK MODE: confirm via the verify endpoint to exercise the real path.
      if (order.mock) {
        await new Promise((r) => setTimeout(r, 700));
        const ok = await verifyAndFinalize(
          {
            razorpay_order_id: order.orderId,
            razorpay_payment_id: `pay_mock_${order.orderId.slice(-8)}`,
            razorpay_signature: "mock_signature",
          },
          amount,
        );
        if (ok) toast.success("Payment successful! Appointment confirmed.");
        return;
      }

      // LIVE MODE: open Razorpay checkout.
      await openRazorpayCheckout({
        keyId: order.keyId,
        orderId: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: HOSPITAL_NAME,
        description: `Consultation — ${doctor.name}`,
        prefill: {
          name:
            state.patientType === "new"
              ? state.newPatient?.patientName
              : undefined,
          email: state.getContactEmail(),
          contact: state.getContactPhone(),
        },
        onSuccess: async (response) => {
          setProcessing(true);
          const ok = await verifyAndFinalize(response, amount);
          if (ok) toast.success("Payment successful! Appointment confirmed.");
          setProcessing(false);
        },
        onDismiss: () => {
          setProcessing(false);
          toast.info(
            "Checkout closed. If money was debited, your booking will be recovered automatically.",
          );
        },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Payment failed. Try again.";
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  }, [store, verifyAndFinalize]);

  return { startPayment, processing };
}
