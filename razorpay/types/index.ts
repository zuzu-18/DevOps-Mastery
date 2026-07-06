// ──────────────────────────────────────────────────────────────
// Core domain types for the appointment booking system
// ──────────────────────────────────────────────────────────────

export interface Doctor {
  id: number;
  name: string;
  department: string;
  qualification: string;
  designation: string;
  experienceYears: number;
  fees: number;
  newPatientFee: number;
  imageUrl?: string;
  consultationHours: string;
}

export type SlotPeriod = "Morning" | "Afternoon" | "Evening";

export interface Slot {
  /** 24h start, e.g. "09:00" */
  start: string;
  /** 24h end, e.g. "10:00" */
  end: string;
  /** Display label, e.g. "09:00 AM" */
  label: string;
  /** Display range, e.g. "09:00 AM - 10:00 AM" */
  range: string;
  period: SlotPeriod;
  booked: boolean;
}

export interface DaySchedule {
  /** ISO date, e.g. "2026-06-07" */
  date: string;
  /** e.g. "Sun" */
  weekdayShort: string;
  /** e.g. "Sunday" */
  weekdayLong: string;
  /** e.g. "07" */
  dayNumber: string;
  /** e.g. "Jun" */
  monthShort: string;
  slots: Slot[];
  hasAvailability: boolean;
}

export type PatientType = "existing" | "new";

export interface ExistingPatientData {
  registrationNumber: string;
  phoneNumber: string;
  yearOfBirth: string;
  agreedToTerms: boolean;
}

export interface NewPatientData {
  salutation?: string;
  patientName: string;
  age: string;
  mobileNumber: string;
  email?: string;
  maritalStatus?: string;
  dateOfBirth?: string;
  mailingAddress?: string;
  city: string;
  pincode?: string;
  relationType?: string;
  relationName?: string;
  agreedToTerms: boolean;
}

export interface PaymentData {
  orderId: string;
  paymentId: string;
  signature?: string;
  amount: number;
  currency: string;
  status: "pending" | "success" | "failed";
  mock?: boolean;
}

export interface SelectedSlot {
  date: string; // ISO
  start: string; // "09:00"
  end: string; // "10:00"
  label: string; // "09:00 AM"
  range: string; // "09:00 AM - 10:00 AM"
  weekdayLong: string; // "Sunday"
  displayDate: string; // "07 June 2026"
}

export interface BookingSummary {
  tokenNumber: string;
  doctor: Doctor;
  selectedSlot: SelectedSlot;
  patientType: PatientType;
  amount: number;
  payment?: PaymentData;
}

// Razorpay browser checkout types
export interface RazorpayOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  mock: boolean;
}

export interface RazorpayCheckoutResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}
