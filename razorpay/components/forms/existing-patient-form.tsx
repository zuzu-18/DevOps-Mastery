"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/forms/field-error";
import {
  existingPatientSchema,
  type ExistingPatientValues,
} from "@/lib/validations";
import type { ExistingPatientData } from "@/types";

interface Props {
  onConfirm: (data: ExistingPatientData) => void;
}

export function ExistingPatientForm({ onConfirm }: Props) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ExistingPatientValues>({
    resolver: zodResolver(existingPatientSchema),
    mode: "onTouched",
    defaultValues: {
      registrationNumber: "",
      phoneNumber: "",
      yearOfBirth: "",
      agreedToTerms: false as unknown as true,
    },
  });

  function onSubmit(values: ExistingPatientValues) {
    onConfirm(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="registrationNumber">
          Registration Number <span className="text-destructive">*</span>
        </Label>
        <Input
          id="registrationNumber"
          placeholder="e.g. REG123456"
          aria-invalid={!!errors.registrationNumber}
          {...register("registrationNumber")}
        />
        <FieldError message={errors.registrationNumber?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="phoneNumber">
            Phone Number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phoneNumber"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit number"
            aria-invalid={!!errors.phoneNumber}
            {...register("phoneNumber")}
          />
          <FieldError message={errors.phoneNumber?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="yearOfBirth">
            Year Of Birth <span className="text-destructive">*</span>
          </Label>
          <Input
            id="yearOfBirth"
            inputMode="numeric"
            maxLength={4}
            placeholder="e.g. 1990"
            aria-invalid={!!errors.yearOfBirth}
            {...register("yearOfBirth")}
          />
          <FieldError message={errors.yearOfBirth?.message} />
        </div>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <Controller
            control={control}
            name="agreedToTerms"
            render={({ field }) => (
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-invalid={!!errors.agreedToTerms}
                className="mt-0.5"
              />
            )}
          />
          <span className="text-sm text-muted-foreground">
            I have read and agree to the{" "}
            <span className="font-medium text-primary">Terms &amp; Conditions</span>{" "}
            and{" "}
            <span className="font-medium text-primary">Privacy Policy</span>.
          </span>
        </label>
        <FieldError message={errors.agreedToTerms?.message} />
      </div>

      <Button type="submit" size="lg" className="w-full">
        <CalendarCheck className="h-5 w-5" />
        Confirm Appointment
      </Button>
    </form>
  );
}
