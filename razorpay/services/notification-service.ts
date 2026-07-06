import type { BookingSummary } from "@/types";
import { formatINR } from "@/lib/utils";

// ──────────────────────────────────────────────────────────────
// Mock notification service.
// No real SMS/Email integration — these simply log a formatted
// message and resolve, simulating an async gateway call.
// ──────────────────────────────────────────────────────────────

export interface MockNotificationResult {
  channel: "sms" | "email";
  to: string;
  message: string;
  sentAt: string;
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendMockSMS(
  to: string,
  booking: BookingSummary,
): Promise<MockNotificationResult> {
  await delay(400);
  const message = [
    "Appointment Confirmed",
    "",
    `Token: ${booking.tokenNumber}`,
    `Doctor: ${booking.doctor.name}`,
    `Date: ${booking.selectedSlot.displayDate}`,
    `Time: ${booking.selectedSlot.label}`,
  ].join("\n");

  // eslint-disable-next-line no-console
  console.info(`[MOCK SMS → ${to}]\n${message}`);

  return { channel: "sms", to, message, sentAt: new Date().toISOString() };
}

export async function sendMockEmail(
  to: string,
  booking: BookingSummary,
): Promise<MockNotificationResult> {
  await delay(400);
  const subject = "Appointment Confirmation";
  const body = [
    "Your appointment has been booked successfully.",
    "",
    `Token Number : ${booking.tokenNumber}`,
    `Doctor       : ${booking.doctor.name}`,
    `Department   : ${booking.doctor.department}`,
    `Date         : ${booking.selectedSlot.displayDate}`,
    `Time         : ${booking.selectedSlot.range}`,
    `Amount Paid  : ${formatINR(booking.amount)}`,
    "",
    "Thank you for choosing MediCare Hospital.",
  ].join("\n");

  const message = `Subject: ${subject}\n\n${body}`;
  // eslint-disable-next-line no-console
  console.info(`[MOCK EMAIL → ${to}]\n${message}`);

  return { channel: "email", to, message, sentAt: new Date().toISOString() };
}

/** Fire both mock notifications. Never throws — notification failure
 *  should not block a successful booking. */
export async function sendBookingNotifications(
  booking: BookingSummary,
  contacts: { phone?: string; email?: string },
): Promise<MockNotificationResult[]> {
  const tasks: Promise<MockNotificationResult>[] = [];
  if (contacts.phone) tasks.push(sendMockSMS(contacts.phone, booking));
  if (contacts.email) tasks.push(sendMockEmail(contacts.email, booking));
  try {
    return await Promise.all(tasks);
  } catch {
    return [];
  }
}
