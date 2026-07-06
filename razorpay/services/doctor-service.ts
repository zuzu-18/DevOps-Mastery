import { DAYS_TO_GENERATE, DOCTOR, SLOT_START_HOURS } from "@/lib/constants";
import { seededRandom } from "@/lib/utils";
import type { DaySchedule, Doctor, Slot, SlotPeriod } from "@/types";

const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function getDoctor(): Doctor {
  return DOCTOR;
}

function to12Hour(hour24: number): string {
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(h).padStart(2, "0")}:00 ${suffix}`;
}

function periodFor(hour24: number): SlotPeriod {
  if (hour24 < 12) return "Morning";
  if (hour24 < 17) return "Afternoon";
  return "Evening";
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Build the slots for a given day. Booked slots are derived deterministically
 * from a seed so the server and client renders agree (no hydration mismatch).
 */
function buildSlots(dayIndex: number): Slot[] {
  return SLOT_START_HOURS.map((startHour, slotIndex) => {
    const endHour = startHour + 1;
    const label = to12Hour(startHour);
    const range = `${to12Hour(startHour)} - ${to12Hour(endHour)}`;
    // ~35% of slots booked, deterministic per (day, slot).
    const booked = seededRandom((dayIndex + 1) * 100 + slotIndex * 7) < 0.35;
    return {
      start: `${String(startHour).padStart(2, "0")}:00`,
      end: `${String(endHour).padStart(2, "0")}:00`,
      label,
      range,
      period: periodFor(startHour),
      booked,
    };
  });
}

/**
 * Generate the next N days of schedule starting from `baseDate`.
 * Pass an explicit baseDate from the caller to keep things deterministic.
 */
export function generateSchedule(baseDate: Date): DaySchedule[] {
  const days: DaySchedule[] = [];
  for (let i = 0; i < DAYS_TO_GENERATE; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const slots = buildSlots(i);
    days.push({
      date: toISODate(d),
      weekdayShort: WEEKDAYS_SHORT[d.getDay()],
      weekdayLong: WEEKDAYS_LONG[d.getDay()],
      dayNumber: String(d.getDate()).padStart(2, "0"),
      monthShort: MONTHS_SHORT[d.getMonth()],
      slots,
      hasAvailability: slots.some((s) => !s.booked),
    });
  }
  return days;
}

/** Pretty date for display, e.g. "07 June 2026". */
export function formatDisplayDate(isoDate: string): string {
  const MONTHS_LONG = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${String(d).padStart(2, "0")} ${MONTHS_LONG[m - 1]} ${y}`;
}
