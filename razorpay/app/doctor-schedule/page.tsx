"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CalendarDays, ArrowRight, ArrowLeft } from "lucide-react";

import { PageShell } from "@/components/page-shell";
import { DoctorCard } from "@/components/doctor-card";
import { DateScroller } from "@/components/date-scroller";
import { SlotGrid } from "@/components/slot-grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBookingStore } from "@/store/booking-store";
import {
  formatDisplayDate,
  generateSchedule,
  getDoctor,
} from "@/services/doctor-service";
import type { DaySchedule, Slot } from "@/types";

export default function DoctorSchedulePage() {
  const router = useRouter();
  const doctor = useBookingStore((s) => s.doctor) ?? getDoctor();
  const setDoctor = useBookingStore((s) => s.setDoctor);
  const setSelectedSlot = useBookingStore((s) => s.setSelectedSlot);

  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState<DaySchedule[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setLocalSlot] = useState<Slot | null>(null);

  // Generate schedule on the client to avoid hydration mismatch on dates.
  useEffect(() => {
    setDoctor(getDoctor());
    const days = generateSchedule(new Date());
    setSchedule(days);
    const firstAvailable = days.find((d) => d.hasAvailability) ?? days[0];
    setSelectedDate(firstAvailable?.date ?? null);
    setLoading(false);
  }, [setDoctor]);

  const selectedDay = useMemo(
    () => schedule.find((d) => d.date === selectedDate) ?? null,
    [schedule, selectedDate],
  );

  function handleDateSelect(date: string) {
    setSelectedDate(date);
    setLocalSlot(null);
  }

  function handleContinue() {
    if (!selectedDay || !selectedSlot) {
      toast.error("Please select an available slot to continue");
      return;
    }
    setSelectedSlot({
      date: selectedDay.date,
      start: selectedSlot.start,
      end: selectedSlot.end,
      label: selectedSlot.label,
      range: selectedSlot.range,
      weekdayLong: selectedDay.weekdayLong,
      displayDate: formatDisplayDate(selectedDay.date),
    });
    router.push("/appointment");
  }

  return (
    <PageShell step={2}>
      <DoctorCard doctor={doctor} />

      <Card className="mt-6">
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold">Select Appointment Date</h3>
          </div>

          {loading ? (
            <div className="flex gap-3">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-[72px] shrink-0" />
              ))}
            </div>
          ) : (
            <DateScroller
              days={schedule}
              selectedDate={selectedDate}
              onSelect={handleDateSelect}
            />
          )}
        </CardContent>
      </Card>

      {!loading && selectedDay && (
        <motion.div
          key={selectedDay.date}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="mt-6">
            <CardContent className="p-5 sm:p-6">
              <div className="mb-5">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Appointment
                </p>
                <h3 className="text-base font-semibold">
                  {selectedDay.weekdayLong.toUpperCase()} ({doctor.consultationHours})
                </h3>
              </div>

              <SlotGrid
                day={selectedDay}
                selectedStart={selectedSlot?.start ?? null}
                onSelect={setLocalSlot}
              />
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="outline" onClick={() => router.push("/")}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button
          size="lg"
          onClick={handleContinue}
          disabled={!selectedSlot}
          className="sm:min-w-[200px]"
        >
          Continue
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </PageShell>
  );
}
