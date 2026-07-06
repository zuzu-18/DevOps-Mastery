"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Download,
  RotateCcw,
  Hash,
  User,
  Calendar,
  Clock,
  IndianRupee,
  Receipt,
  Loader2,
  AlertTriangle,
} from "lucide-react";

import { PageShell } from "@/components/page-shell";
import { SuccessCheck } from "@/components/success-check";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useBookingStore } from "@/store/booking-store";
import { useFinalizeBooking } from "@/hooks/use-finalize-booking";
import { useMounted } from "@/hooks/use-mounted";
import { generateReceiptPDF } from "@/lib/receipt";
import { formatINR } from "@/lib/utils";
import type { BookingSummary } from "@/types";

type Phase = "checking" | "confirmed" | "failed";

function DetailRow({
  icon: Icon,
  label,
  value,
  highlight,
}: {
  icon: typeof Hash;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-4 w-4" />
        {label}
      </span>
      <span
        className={
          highlight
            ? "text-base font-bold text-primary"
            : "text-sm font-semibold text-foreground"
        }
      >
        {value}
      </span>
    </div>
  );
}

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useMounted();
  const finalize = useFinalizeBooking();
  const ran = useRef(false);

  const doctor = useBookingStore((s) => s.doctor);
  const selectedSlot = useBookingStore((s) => s.selectedSlot);
  const tokenNumber = useBookingStore((s) => s.tokenNumber);
  const payment = useBookingStore((s) => s.payment);
  const patientType = useBookingStore((s) => s.patientType);
  const reset = useBookingStore((s) => s.reset);

  const [phase, setPhase] = useState<Phase>(
    payment?.status === "success" ? "confirmed" : "checking",
  );

  // Confirm the payment with the server (handles direct redirect landings and
  // page reloads). Falls back to the persisted pending order id.
  useEffect(() => {
    if (!mounted || ran.current) return;
    ran.current = true;

    if (payment?.status === "success") {
      setPhase("confirmed");
      return;
    }

    const orderId =
      searchParams.get("order_id") ??
      useBookingStore.getState().pendingOrderId;

    if (!orderId) {
      // No payment and nothing to confirm → not a real success visit.
      router.replace("/");
      return;
    }

    let cancelled = false;

    (async () => {
      // A few short retries: Razorpay may take a moment to reflect the payment.
      for (let attempt = 0; attempt < 5 && !cancelled; attempt++) {
        try {
          const res = await fetch(
            `/api/order-status?order_id=${encodeURIComponent(orderId)}`,
          );
          const data = await res.json();
          if (res.ok && data.paid) {
            await finalize(
              {
                orderId,
                paymentId: data.paymentId ?? "unknown",
                amount: data.amount
                  ? Number(data.amount) / 100
                  : useBookingStore.getState().getAmount(),
                currency: data.currency ?? "INR",
                status: "success",
                mock: !!data.mock,
              },
              { redirect: false },
            );
            if (!cancelled) setPhase("confirmed");
            return;
          }
        } catch {
          /* retry */
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!cancelled) setPhase("failed");
    })();

    return () => {
      cancelled = true;
    };
  }, [mounted, payment, searchParams, finalize, router]);

  // ── Loading / confirming ──────────────────────────────────
  if (!mounted || phase === "checking") {
    return (
      <PageShell step={5} hideStepper>
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <h1 className="text-xl font-bold">Confirming your payment…</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            Please wait while we verify your payment with the bank. Do not close
            this window.
          </p>
        </div>
      </PageShell>
    );
  }

  // ── Could not confirm ─────────────────────────────────────
  if (phase === "failed" || !doctor || !selectedSlot || !tokenNumber || !payment) {
    return (
      <PageShell step={5} hideStepper>
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-7 w-7" />
          </span>
          <h1 className="text-xl font-bold">We couldn&apos;t confirm payment</h1>
          <p className="text-sm text-muted-foreground">
            If money was debited, don&apos;t worry — it is either auto-refunded
            within ~5 working days or will reflect shortly. Please check your
            email/SMS, or contact us with your reference number.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              variant="outline"
              onClick={() => {
                ran.current = false;
                window.location.reload();
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Check again
            </Button>
            <Button onClick={() => router.push("/")}>Back to Home</Button>
          </div>
        </div>
      </PageShell>
    );
  }

  // ── Confirmed ─────────────────────────────────────────────
  const booking: BookingSummary = {
    tokenNumber,
    doctor,
    selectedSlot,
    patientType,
    amount: payment.amount,
    payment,
  };

  function handleBookAnother() {
    reset();
    router.push("/");
  }

  return (
    <PageShell step={5} hideStepper>
      <div className="flex flex-col items-center text-center">
        <SuccessCheck />
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl"
        >
          Appointment Booked Successfully
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="mt-2 max-w-md text-sm text-muted-foreground"
        >
          A confirmation has been sent to your email and mobile (simulated).
          Please keep your token number handy for your visit.
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="mx-auto mt-8 max-w-md">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-center gap-2 rounded-xl bg-primary/10 py-3 text-primary">
              <Hash className="h-5 w-5" />
              <span className="text-sm font-medium">Token Number</span>
              <span className="text-xl font-bold">{tokenNumber}</span>
            </div>

            <Separator className="my-3" />

            <DetailRow icon={User} label="Doctor Name" value={doctor.name} />
            <DetailRow
              icon={Calendar}
              label="Date"
              value={selectedSlot.displayDate}
            />
            <DetailRow icon={Clock} label="Time" value={selectedSlot.label} />
            <DetailRow
              icon={IndianRupee}
              label="Amount Paid"
              value={formatINR(payment.amount)}
              highlight
            />
            <DetailRow
              icon={Receipt}
              label="Transaction ID"
              value={payment.paymentId}
            />

            {payment.mock && (
              <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
                Mock payment — add real Razorpay keys in{" "}
                <code className="font-mono">.env.local</code> to enable live
                checkout.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <div className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
        <Button
          variant="outline"
          className="sm:flex-1"
          onClick={() => generateReceiptPDF(booking)}
        >
          <Download className="h-4 w-4" />
          Download Receipt
        </Button>
        <Button className="sm:flex-1" onClick={handleBookAnother}>
          <RotateCcw className="h-4 w-4" />
          Book Another Appointment
        </Button>
      </div>
    </PageShell>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}
