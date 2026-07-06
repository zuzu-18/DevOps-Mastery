"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, IndianRupee, Timer, UserPlus, UserCheck } from "lucide-react";

import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ExistingPatientForm } from "@/components/forms/existing-patient-form";
import { NewPatientForm } from "@/components/forms/new-patient-form";
import { ConfirmationDialog } from "@/components/forms/confirmation-dialog";
import { useBookingStore } from "@/store/booking-store";
import { useRazorpayPayment } from "@/hooks/use-razorpay-payment";
import { useCountdown } from "@/hooks/use-countdown";
import { useMounted } from "@/hooks/use-mounted";
import { APPOINTMENT_HOLD_SECONDS } from "@/lib/constants";
import { formatINR, formatTimer, generateTokenNumber } from "@/lib/utils";
import type {
  ExistingPatientData,
  NewPatientData,
  PatientType,
} from "@/types";

export default function AppointmentPage() {
  const router = useRouter();
  const mounted = useMounted();

  const doctor = useBookingStore((s) => s.doctor);
  const selectedSlot = useBookingStore((s) => s.selectedSlot);
  const patientType = useBookingStore((s) => s.patientType);
  const setPatientType = useBookingStore((s) => s.setPatientType);
  const setExistingPatient = useBookingStore((s) => s.setExistingPatient);
  const setNewPatient = useBookingStore((s) => s.setNewPatient);
  const tokenNumber = useBookingStore((s) => s.tokenNumber);
  const setTokenNumber = useBookingStore((s) => s.setTokenNumber);

  const { startPayment, processing } = useRazorpayPayment();
  const hold = useCountdown(APPOINTMENT_HOLD_SECONDS, true);

  const [confirmOpen, setConfirmOpen] = useState(false);

  // Guard: must have a slot selected.
  useEffect(() => {
    if (mounted && !selectedSlot) {
      router.replace("/doctor-schedule");
    }
  }, [mounted, selectedSlot, router]);

  const amount =
    doctor && patientType === "new" ? doctor.newPatientFee : doctor?.fees ?? 0;

  function openConfirmation() {
    const token = generateTokenNumber(
      selectedSlot ? selectedSlot.start.length + selectedSlot.date.length * 24 : 24,
    );
    setTokenNumber(token);
    setConfirmOpen(true);
  }

  function handleExistingConfirm(data: ExistingPatientData) {
    setPatientType("existing");
    setExistingPatient(data);
    openConfirmation();
  }

  function handleNewConfirm(data: NewPatientData) {
    setPatientType("new");
    setNewPatient(data);
    openConfirmation();
  }

  if (!mounted || !doctor || !selectedSlot) {
    return (
      <PageShell step={3}>
        <Skeleton className="mb-6 h-24 w-full" />
        <Skeleton className="mb-6 h-12 w-full" />
        <Skeleton className="h-72 w-full" />
      </PageShell>
    );
  }

  return (
    <PageShell step={3}>
      {/* Summary bar */}
      <Card className="overflow-hidden border-primary/20">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="text-sm">
                <IndianRupee className="h-3.5 w-3.5" />
                {amount}
              </Badge>
              <span className="text-xs font-medium text-muted-foreground">
                {patientType === "new" ? "Advance Booking Fee" : "Doctor Fees"}
              </span>
            </div>
            <p className="text-sm font-semibold text-foreground">
              {selectedSlot.date} {selectedSlot.weekdayLong}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {selectedSlot.range}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-lg bg-destructive/10 px-3 py-2 text-destructive sm:self-auto">
            <Timer className="h-4 w-4" />
            <span className="text-sm font-bold tabular-nums">
              {formatTimer(hold.seconds)}
            </span>
            <span className="text-xs font-medium">Minutes!</span>
          </div>
        </CardContent>
      </Card>

      {/* Patient tabs */}
      <Card className="mt-6">
        <CardContent className="p-5 sm:p-6">
          <Tabs
            value={patientType}
            onValueChange={(v) => setPatientType(v as PatientType)}
          >
            <TabsList>
              <TabsTrigger value="existing">
                <UserCheck className="h-4 w-4" />
                Existing Patient
              </TabsTrigger>
              <TabsTrigger value="new">
                <UserPlus className="h-4 w-4" />
                New Patient
              </TabsTrigger>
            </TabsList>

            <TabsContent value="existing">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-5 flex items-center gap-2 rounded-lg bg-accent/60 p-3">
                  <Badge variant="default">
                    <IndianRupee className="h-3 w-3" />
                    {doctor.fees}
                  </Badge>
                  <span className="text-sm text-accent-foreground">
                    Doctor Consultation Fee
                  </span>
                </div>
                <ExistingPatientForm onConfirm={handleExistingConfirm} />
              </motion.div>
            </TabsContent>

            <TabsContent value="new">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-5 flex items-center gap-2 rounded-lg bg-accent/60 p-3">
                  <Badge variant="default">
                    <IndianRupee className="h-3 w-3" />
                    {doctor.newPatientFee}
                  </Badge>
                  <span className="text-sm text-accent-foreground">
                    Advance Booking Fee
                  </span>
                </div>
                <NewPatientForm onConfirm={handleNewConfirm} />
              </motion.div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="mt-6">
        <Button variant="outline" onClick={() => router.push("/doctor-schedule")}>
          <ArrowLeft className="h-4 w-4" />
          Back to Schedule
        </Button>
      </div>

      {tokenNumber && (
        <ConfirmationDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          tokenNumber={tokenNumber}
          doctor={doctor}
          slot={selectedSlot}
          processing={processing}
          onProceed={startPayment}
        />
      )}
    </PageShell>
  );
}
