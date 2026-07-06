"use client";

import { CalendarCheck, CreditCard, Loader2, Hash, User, Calendar, Clock } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Doctor, SelectedSlot } from "@/types";

interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tokenNumber: string;
  doctor: Doctor;
  slot: SelectedSlot;
  processing: boolean;
  onProceed: () => void;
}

function Row({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Hash;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-4 w-4" />
        {label}
      </span>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}

export function ConfirmationDialog({
  open,
  onOpenChange,
  tokenNumber,
  doctor,
  slot,
  processing,
  onProceed,
}: ConfirmationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !processing && onOpenChange(o)}>
      <DialogContent>
        <DialogHeader className="items-center text-center">
          <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CalendarCheck className="h-6 w-6" />
          </span>
          <DialogTitle>Appointment Summary</DialogTitle>
          <DialogDescription>
            Please review your appointment details before payment.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border bg-muted/40 p-4">
          <div className="mb-2 flex items-center justify-center gap-2 rounded-lg bg-primary/10 py-2 text-primary">
            <Hash className="h-4 w-4" />
            <span className="text-sm font-medium">Token Number</span>
            <span className="text-base font-bold">{tokenNumber}</span>
          </div>
          <Separator className="my-2" />
          <Row icon={User} label="Doctor" value={doctor.name} />
          <Row icon={Calendar} label="Date" value={slot.displayDate} />
          <Row icon={Clock} label="Time" value={slot.label} />
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Please proceed to payment to confirm your booking.
        </p>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={processing}
            className="sm:flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={onProceed}
            disabled={processing}
            className="sm:flex-1"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing…
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                Proceed To Payment
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
