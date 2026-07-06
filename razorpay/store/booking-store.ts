import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Doctor,
  ExistingPatientData,
  NewPatientData,
  PatientType,
  PaymentData,
  SelectedSlot,
} from "@/types";

interface VerificationState {
  email: string;
  mobile: string;
  verified: boolean;
}

interface BookingState {
  // Verification
  verification: VerificationState;
  setVerification: (data: VerificationState) => void;

  // Doctor
  doctor: Doctor | null;
  setDoctor: (doctor: Doctor) => void;

  // Slot
  selectedSlot: SelectedSlot | null;
  setSelectedSlot: (slot: SelectedSlot | null) => void;

  // Patient
  patientType: PatientType;
  setPatientType: (type: PatientType) => void;
  existingPatient: ExistingPatientData | null;
  newPatient: NewPatientData | null;
  setExistingPatient: (data: ExistingPatientData) => void;
  setNewPatient: (data: NewPatientData) => void;

  // Booking
  tokenNumber: string | null;
  setTokenNumber: (token: string) => void;

  // Payment
  payment: PaymentData | null;
  setPayment: (payment: PaymentData) => void;

  /** Order id of an in-flight payment, used to recover stranded payments. */
  pendingOrderId: string | null;
  setPendingOrderId: (orderId: string | null) => void;

  // Helpers
  getAmount: () => number;
  getContactPhone: () => string | undefined;
  getContactEmail: () => string | undefined;
  reset: () => void;
}

const initialState = {
  verification: { email: "", mobile: "", verified: false },
  doctor: null as Doctor | null,
  selectedSlot: null as SelectedSlot | null,
  patientType: "existing" as PatientType,
  existingPatient: null as ExistingPatientData | null,
  newPatient: null as NewPatientData | null,
  tokenNumber: null as string | null,
  payment: null as PaymentData | null,
  pendingOrderId: null as string | null,
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setVerification: (verification) => set({ verification }),
      setDoctor: (doctor) => set({ doctor }),
      setSelectedSlot: (selectedSlot) => set({ selectedSlot }),
      setPatientType: (patientType) => set({ patientType }),
      setExistingPatient: (existingPatient) => set({ existingPatient }),
      setNewPatient: (newPatient) => set({ newPatient }),
      setTokenNumber: (tokenNumber) => set({ tokenNumber }),
      setPayment: (payment) => set({ payment }),
      setPendingOrderId: (pendingOrderId) => set({ pendingOrderId }),

      getAmount: () => {
        const { doctor, patientType } = get();
        if (!doctor) return 0;
        return patientType === "new" ? doctor.newPatientFee : doctor.fees;
      },

      getContactPhone: () => {
        const { patientType, existingPatient, newPatient, verification } = get();
        if (patientType === "new") return newPatient?.mobileNumber || verification.mobile;
        return existingPatient?.phoneNumber || verification.mobile;
      },

      getContactEmail: () => {
        const { patientType, newPatient, verification } = get();
        if (patientType === "new") return newPatient?.email || verification.email;
        return verification.email;
      },

      reset: () => set({ ...initialState }),
    }),
    {
      name: "medicare-booking",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        verification: state.verification,
        doctor: state.doctor,
        selectedSlot: state.selectedSlot,
        patientType: state.patientType,
        existingPatient: state.existingPatient,
        newPatient: state.newPatient,
        tokenNumber: state.tokenNumber,
        payment: state.payment,
        pendingOrderId: state.pendingOrderId,
      }),
    },
  ),
);
