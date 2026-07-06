"use client";

import { jsPDF } from "jspdf";
import type { BookingSummary } from "@/types";
import { HOSPITAL_NAME, HOSPITAL_TAGLINE } from "@/lib/constants";
import { formatINR } from "@/lib/utils";

/** Generate and trigger download of a PDF appointment receipt. */
export function generateReceiptPDF(booking: BookingSummary) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const blue = { r: 37, g: 99, b: 235 };
  const dark = { r: 15, g: 23, b: 42 };
  const gray = { r: 100, g: 116, b: 139 };

  // Header band
  doc.setFillColor(blue.r, blue.g, blue.b);
  doc.rect(0, 0, pageWidth, 90, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(HOSPITAL_NAME, 40, 45);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(HOSPITAL_TAGLINE, 40, 66);

  doc.setFontSize(10);
  doc.text("APPOINTMENT RECEIPT", pageWidth - 40, 45, { align: "right" });
  doc.text(booking.tokenNumber, pageWidth - 40, 64, { align: "right" });

  // Confirmed badge
  let y = 130;
  doc.setTextColor(22, 163, 74);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Payment Successful - Appointment Confirmed", 40, y);

  // Detail rows
  y += 36;
  const rows: [string, string][] = [
    ["Token Number", booking.tokenNumber],
    ["Doctor", booking.doctor.name],
    ["Department", booking.doctor.department],
    ["Qualification", booking.doctor.qualification],
    ["Date", booking.selectedSlot.displayDate],
    ["Day", booking.selectedSlot.weekdayLong],
    ["Time", booking.selectedSlot.range],
    ["Patient Type", booking.patientType === "new" ? "New Patient" : "Existing Patient"],
    ["Amount Paid", formatINR(booking.amount)],
    ["Transaction ID", booking.payment?.paymentId ?? "—"],
    ["Order ID", booking.payment?.orderId ?? "—"],
    ["Status", "PAID"],
  ];

  doc.setFontSize(11);
  rows.forEach(([label, value], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(241, 245, 249);
      doc.rect(40, y - 14, pageWidth - 80, 26, "F");
    }
    doc.setFont("helvetica", "normal");
    doc.setTextColor(gray.r, gray.g, gray.b);
    doc.text(label, 52, y + 3);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(dark.r, dark.g, dark.b);
    doc.text(String(value), pageWidth - 52, y + 3, { align: "right" });
    y += 26;
  });

  // Footer
  y += 30;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, pageWidth - 40, y);
  y += 24;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(gray.r, gray.g, gray.b);
  doc.text(
    "This is a computer-generated receipt and does not require a signature.",
    40,
    y,
  );
  doc.text(
    "Please arrive 15 minutes before your scheduled appointment time.",
    40,
    y + 16,
  );
  doc.text(
    `Generated on ${new Date().toLocaleString("en-IN")}`,
    40,
    y + 32,
  );

  doc.save(`MediCare-Receipt-${booking.tokenNumber}.pdf`);
}
