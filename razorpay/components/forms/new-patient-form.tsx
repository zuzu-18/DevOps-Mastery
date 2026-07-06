"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldError } from "@/components/forms/field-error";
import {
  MARITAL_STATUSES,
  RELATION_TYPES,
  SALUTATIONS,
} from "@/lib/constants";
import { newPatientSchema, type NewPatientValues } from "@/lib/validations";
import type { NewPatientData } from "@/types";

interface Props {
  onConfirm: (data: NewPatientData) => void;
}

export function NewPatientForm({ onConfirm }: Props) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<NewPatientValues>({
    resolver: zodResolver(newPatientSchema),
    mode: "onTouched",
    defaultValues: {
      salutation: "",
      patientName: "",
      age: "",
      mobileNumber: "",
      email: "",
      maritalStatus: "",
      dateOfBirth: "",
      mailingAddress: "",
      city: "",
      pincode: "",
      relationType: "",
      relationName: "",
      agreedToTerms: false as unknown as true,
    },
  });

  function onSubmit(values: NewPatientValues) {
    onConfirm(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {/* Salutation + Name */}
      <div className="grid gap-5 sm:grid-cols-[140px_1fr]">
        <div className="space-y-1.5">
          <Label>Salutation</Label>
          <Controller
            control={control}
            name="salutation"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {SALUTATIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="patientName">
            Patient Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="patientName"
            placeholder="Full name"
            aria-invalid={!!errors.patientName}
            {...register("patientName")}
          />
          <FieldError message={errors.patientName?.message} />
        </div>
      </div>

      {/* Age + Mobile */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="age">
            Age <span className="text-destructive">*</span>
          </Label>
          <Input
            id="age"
            inputMode="numeric"
            maxLength={3}
            placeholder="e.g. 32"
            aria-invalid={!!errors.age}
            {...register("age")}
          />
          <FieldError message={errors.age?.message} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="mobileNumber">
            Mobile Number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="mobileNumber"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit number"
            aria-invalid={!!errors.mobileNumber}
            {...register("mobileNumber")}
          />
          <FieldError message={errors.mobileNumber?.message} />
        </div>
      </div>

      {/* Email + Marital */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email ID</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="space-y-1.5">
          <Label>Marital Status</Label>
          <Controller
            control={control}
            name="maritalStatus"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {MARITAL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      {/* DOB + City */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="dateOfBirth">Date Of Birth</Label>
          <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="city">
            City <span className="text-destructive">*</span>
          </Label>
          <Input
            id="city"
            placeholder="City"
            aria-invalid={!!errors.city}
            {...register("city")}
          />
          <FieldError message={errors.city?.message} />
        </div>
      </div>

      {/* Address */}
      <div className="space-y-1.5">
        <Label htmlFor="mailingAddress">Mailing Address</Label>
        <Input
          id="mailingAddress"
          placeholder="Street, area, landmark"
          {...register("mailingAddress")}
        />
      </div>

      {/* Pincode + Relation type */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pincode">Pincode</Label>
          <Input
            id="pincode"
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit pincode"
            aria-invalid={!!errors.pincode}
            {...register("pincode")}
          />
          <FieldError message={errors.pincode?.message} />
        </div>
        <div className="space-y-1.5">
          <Label>Relation Type</Label>
          <Controller
            control={control}
            name="relationType"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {RELATION_TYPES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      {/* Relation name */}
      <div className="space-y-1.5">
        <Label htmlFor="relationName">Relation Name</Label>
        <Input
          id="relationName"
          placeholder="Name of relation"
          {...register("relationName")}
        />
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
