import type { Doctor } from "@/types";

export const HOSPITAL_NAME = "MediCare Hospital";
export const HOSPITAL_TAGLINE = "Compassionate Care, Advanced Medicine";

/** The single seed doctor used across the booking flow. */
export const DOCTOR: Doctor = {
  id: 1,
  name: "UDAYAKUMAR M",
  department: "UROLOGY",
  qualification: "MS (GENERAL), MCH (UROLOGY)",
  designation: "SENIOR CONSULTANT",
  experienceYears: 18,
  fees: 1,
  newPatientFee: 1,
  imageUrl:
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80",
  consultationHours: "09:00 - 20:00",
};

/** Slot start times in 24h, slots are 1 hour long. */
export const SLOT_START_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

export const DAYS_TO_GENERATE = 30;

/** Visual-only payment hold window for the appointment page (seconds). */
export const APPOINTMENT_HOLD_SECONDS = 30 * 60; // 30:00

/** Visual-only OTP countdown (seconds). */
export const OTP_COUNTDOWN_SECONDS = 2 * 60; // 02:00

export const SALUTATIONS = ["Mr.", "Mrs.", "Ms.", "Dr.", "Master", "Baby"];
export const MARITAL_STATUSES = ["Single", "Married", "Divorced", "Widowed"];
export const RELATION_TYPES = [
  "Self",
  "Spouse",
  "Child",
  "Parent",
  "Sibling",
  "Guardian",
  "Other",
];

export const STEPS = [
  { id: 1, label: "Verify Mobile", path: "/" },
  { id: 2, label: "Select Slot", path: "/doctor-schedule" },
  { id: 3, label: "Patient Details", path: "/appointment" },
  { id: 4, label: "Payment", path: "/appointment" },
  { id: 5, label: "Confirmation", path: "/success" },
] as const;
