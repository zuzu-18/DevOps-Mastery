import { z } from "zod";

// ──────────────────────────────────────────────────────────────
// Verification (Page 1)
// Verify with EITHER email OR mobile — only one channel is required.
// ──────────────────────────────────────────────────────────────
export const verificationSchema = z
  .object({
    email: z.string().optional().default(""),
    emailOtp: z.string().optional().default(""),
    mobile: z.string().optional().default(""),
    mobileOtp: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    const emailFilled = (data.email ?? "").trim().length > 0;
    const mobileFilled = (data.mobile ?? "").trim().length > 0;

    // Nothing entered at all.
    if (!emailFilled && !mobileFilled) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Verify using your email or mobile number",
      });
      return;
    }

    let emailComplete = false;
    if (emailFilled) {
      const validEmail = z.string().email().safeParse(data.email).success;
      if (!validEmail) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["email"],
          message: "Enter a valid email address",
        });
      }
      if (!(data.emailOtp ?? "").trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["emailOtp"],
          message: "OTP cannot be empty",
        });
      }
      emailComplete = validEmail && !!(data.emailOtp ?? "").trim();
    }

    let mobileComplete = false;
    if (mobileFilled) {
      const validMobile = /^[0-9]{10}$/.test(data.mobile ?? "");
      if (!validMobile) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["mobile"],
          message: "Enter a valid 10-digit mobile number",
        });
      }
      if (!(data.mobileOtp ?? "").trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["mobileOtp"],
          message: "OTP cannot be empty",
        });
      }
      mobileComplete = validMobile && !!(data.mobileOtp ?? "").trim();
    }

    // At least one channel must be fully completed.
    if (!emailComplete && !mobileComplete) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: emailFilled ? ["emailOtp"] : ["mobileOtp"],
        message: "Complete verification for at least one channel",
      });
    }
  });

export type VerificationValues = z.infer<typeof verificationSchema>;

// ──────────────────────────────────────────────────────────────
// Existing Patient (Page 3)
// ──────────────────────────────────────────────────────────────
export const existingPatientSchema = z.object({
  registrationNumber: z.string().min(1, "Registration number is required"),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^[0-9]{10}$/, "Enter a valid 10-digit phone number"),
  yearOfBirth: z
    .string()
    .min(1, "Year of birth is required")
    .regex(/^[0-9]{4}$/, "Enter a valid 4-digit year"),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Terms & Conditions" }),
  }),
});

export type ExistingPatientValues = z.infer<typeof existingPatientSchema>;

// ──────────────────────────────────────────────────────────────
// New Patient (Page 3)
// ──────────────────────────────────────────────────────────────
export const newPatientSchema = z.object({
  salutation: z.string().optional(),
  patientName: z.string().min(1, "Patient name is required").min(2, "Name is too short"),
  age: z
    .string()
    .min(1, "Age is required")
    .refine((v) => /^[0-9]{1,3}$/.test(v) && Number(v) > 0 && Number(v) < 130, {
      message: "Enter a valid age",
    }),
  mobileNumber: z
    .string()
    .min(1, "Mobile number is required")
    .regex(/^[0-9]{10}$/, "Enter a valid 10-digit mobile number"),
  email: z
    .string()
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Enter a valid email address",
    }),
  maritalStatus: z.string().optional(),
  dateOfBirth: z.string().optional(),
  mailingAddress: z.string().optional(),
  city: z.string().min(1, "City is required"),
  pincode: z
    .string()
    .optional()
    .refine((v) => !v || /^[0-9]{6}$/.test(v), {
      message: "Enter a valid 6-digit pincode",
    }),
  relationType: z.string().optional(),
  relationName: z.string().optional(),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Terms & Conditions" }),
  }),
});

export type NewPatientValues = z.infer<typeof newPatientSchema>;
