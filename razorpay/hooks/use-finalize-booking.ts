"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import { useBookingStore } from "@/store/booking-store";
import { sendBookingNotifications } from "@/services/notification-service";
import type { BookingSummary, PaymentData } from "@/types";

/**
 * Commits a verified payment to the store, fires the mock notifications, clears
 * the pending-order marker, and routes to the success page. Shared by the
 * checkout handler and the stranded-payment recovery flow so the behaviour is
 * identical no matter how the payment was confirmed.
 */
export function useFinalizeBooking() {
  const router = useRouter();

  return useCallback(
    async (payment: PaymentData, options?: { redirect?: boolean }) => {
      const state = useBookingStore.getState();
      state.setPayment(payment);
      state.setPendingOrderId(null);

      if (state.doctor && state.selectedSlot && state.tokenNumber) {
        const summary: BookingSummary = {
          tokenNumber: state.tokenNumber,
          doctor: state.doctor,
          selectedSlot: state.selectedSlot,
          patientType: state.patientType,
          amount: payment.amount,
          payment,
        };
        await sendBookingNotifications(summary, {
          phone: state.getContactPhone(),
          email: state.getContactEmail(),
        });
      }

      if (options?.redirect !== false) {
        router.push("/success");
      }
    },
    [router],
  );
}
