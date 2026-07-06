import { HeartPulse, Stethoscope } from "lucide-react";

import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { VerificationForm } from "@/components/forms/verification-form";
import { HOSPITAL_NAME } from "@/lib/constants";

export default function HomePage() {
  return (
    <PageShell step={1}>
      <div className="mb-7 flex flex-col items-center text-center">
        <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-blue-500 text-primary-foreground shadow-card">
          <HeartPulse className="h-8 w-8" strokeWidth={2.25} />
        </span>
        <p className="text-sm font-medium uppercase tracking-wider text-primary">
          {HOSPITAL_NAME}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Book Doctor Appointment
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Verify your email and mobile number to begin. Your details are kept
          secure throughout the booking process.
        </p>
      </div>

      <Card>
        <CardContent className="p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3 rounded-lg bg-accent/60 p-3 text-sm text-accent-foreground">
            <Stethoscope className="h-5 w-5 shrink-0" />
            <p>
              This is a demo flow. OTPs are not really sent — enter any value to
              continue.
            </p>
          </div>
          <VerificationForm />
        </CardContent>
      </Card>
    </PageShell>
  );
}
