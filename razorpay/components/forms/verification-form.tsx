"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { z } from "zod";
import { Mail, Phone, ShieldCheck, Send, Timer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OtpModal } from "@/components/forms/otp-modal";
import { FieldError } from "@/components/forms/field-error";
import { useCountdown } from "@/hooks/use-countdown";
import { useBookingStore } from "@/store/booking-store";
import { getDoctor } from "@/services/doctor-service";
import { OTP_COUNTDOWN_SECONDS } from "@/lib/constants";
import { formatTimer } from "@/lib/utils";
import {
  verificationSchema,
  type VerificationValues,
} from "@/lib/validations";

type Method = "email" | "mobile";

export function VerificationForm() {
  const router = useRouter();
  const setVerification = useBookingStore((s) => s.setVerification);
  const setDoctor = useBookingStore((s) => s.setDoctor);

  const [method, setMethod] = useState<Method>("email");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [modal, setModal] = useState<{
    open: boolean;
    channel: "Email" | "Mobile";
    destination: string;
  }>({ open: false, channel: "Email", destination: "" });

  const mobileTimer = useCountdown(OTP_COUNTDOWN_SECONDS, false);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<VerificationValues>({
    resolver: zodResolver(verificationSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      emailOtp: "",
      mobile: "",
      mobileOtp: "",
    },
  });

  function handleMethodChange(value: string) {
    const next = value as Method;
    setMethod(next);
    clearErrors();
    // Keep only the active channel's data so validation targets it alone.
    if (next === "email") {
      setValue("mobile", "");
      setValue("mobileOtp", "");
      setMobileOtpSent(false);
    } else {
      setValue("email", "");
      setValue("emailOtp", "");
      setEmailOtpSent(false);
    }
  }

  function handleSendEmailOtp() {
    const email = getValues("email") ?? "";
    if (!z.string().email().safeParse(email).success) {
      setError("email", { message: "Enter a valid email address" });
      return;
    }
    clearErrors("email");
    setEmailOtpSent(true);
    setModal({ open: true, channel: "Email", destination: email });
    toast.success("Email OTP sent successfully");
  }

  function handleSendMobileOtp() {
    const mobile = getValues("mobile") ?? "";
    if (!/^[0-9]{10}$/.test(mobile)) {
      setError("mobile", { message: "Enter a valid 10-digit mobile number" });
      return;
    }
    clearErrors("mobile");
    setMobileOtpSent(true);
    mobileTimer.reset(OTP_COUNTDOWN_SECONDS);
    setModal({ open: true, channel: "Mobile", destination: mobile });
    toast.success("Mobile OTP sent successfully");
  }

  function onSubmit(values: VerificationValues) {
    setDoctor(getDoctor());
    setVerification({
      email: values.email ?? "",
      mobile: values.mobile ?? "",
      verified: true,
    });
    toast.success("Verification successful");
    router.push("/doctor-schedule");
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Tabs value={method} onValueChange={handleMethodChange}>
          <TabsList>
            <TabsTrigger value="email">
              <Mail className="h-4 w-4" />
              Email
            </TabsTrigger>
            <TabsTrigger value="mobile">
              <Phone className="h-4 w-4" />
              Mobile
            </TabsTrigger>
          </TabsList>

          {/* Email verification */}
          <TabsContent value="email" className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="email">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSendEmailOtp}
                  className="shrink-0"
                >
                  <Send className="h-4 w-4" />
                  Send OTP
                </Button>
              </div>
              <FieldError message={errors.email?.message} />
            </div>

            {emailOtpSent && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1.5"
              >
                <Label htmlFor="emailOtp">Enter Email OTP</Label>
                <Input
                  id="emailOtp"
                  inputMode="numeric"
                  placeholder="Enter any OTP"
                  aria-invalid={!!errors.emailOtp}
                  {...register("emailOtp")}
                />
                <FieldError message={errors.emailOtp?.message} />
              </motion.div>
            )}
          </TabsContent>

          {/* Mobile verification */}
          <TabsContent value="mobile" className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="mobile">
                Mobile Number <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  aria-invalid={!!errors.mobile}
                  {...register("mobile")}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSendMobileOtp}
                  className="shrink-0"
                >
                  <Send className="h-4 w-4" />
                  Send OTP
                </Button>
              </div>
              <FieldError message={errors.mobile?.message} />
            </div>

            {mobileOtpSent && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <Label htmlFor="mobileOtp">Enter OTP</Label>
                  <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <Timer className="h-3.5 w-3.5" />
                    {formatTimer(mobileTimer.seconds)}
                  </span>
                </div>
                <Input
                  id="mobileOtp"
                  inputMode="numeric"
                  placeholder="Enter any OTP"
                  aria-invalid={!!errors.mobileOtp}
                  {...register("mobileOtp")}
                />
                <FieldError message={errors.mobileOtp?.message} />
              </motion.div>
            )}
          </TabsContent>
        </Tabs>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          <ShieldCheck className="h-5 w-5" />
          Proceed To Appointment
        </Button>
      </form>

      <OtpModal
        open={modal.open}
        onOpenChange={(open) => setModal((m) => ({ ...m, open }))}
        channel={modal.channel}
        destination={modal.destination}
      />
    </>
  );
}
