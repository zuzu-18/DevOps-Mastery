"use client";

import { MailCheck } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface OtpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  destination: string;
  channel: "Email" | "Mobile";
}

export function OtpModal({
  open,
  onOpenChange,
  destination,
  channel,
}: OtpModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader className="items-center text-center">
          <span className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
            <MailCheck className="h-7 w-7" />
          </span>
          <DialogTitle>OTP Sent Successfully</DialogTitle>
          <DialogDescription>
            A one-time password has been sent to your {channel.toLowerCase()}
            {destination ? (
              <>
                {" "}
                <span className="font-medium text-foreground">{destination}</span>
              </>
            ) : null}
            . For this demo, you may enter any value.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
