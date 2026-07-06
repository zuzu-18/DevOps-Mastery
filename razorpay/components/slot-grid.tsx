"use client";

import { motion } from "framer-motion";
import { Sunrise, Sun, Sunset, CalendarX2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { DaySchedule, Slot, SlotPeriod } from "@/types";

const PERIOD_META: Record<
  SlotPeriod,
  { icon: typeof Sun; gradient: string }
> = {
  Morning: { icon: Sunrise, gradient: "text-amber-500" },
  Afternoon: { icon: Sun, gradient: "text-orange-500" },
  Evening: { icon: Sunset, gradient: "text-indigo-500" },
};

interface SlotGridProps {
  day: DaySchedule;
  selectedStart: string | null;
  onSelect: (slot: Slot) => void;
}

export function SlotGrid({ day, selectedStart, onSelect }: SlotGridProps) {
  if (!day.hasAvailability) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-14 text-center">
        <CalendarX2 className="h-10 w-10 text-muted-foreground/60" />
        <p className="text-sm font-medium text-muted-foreground">
          No Slot Available
        </p>
        <p className="text-xs text-muted-foreground/70">
          Please pick another date from the calendar above.
        </p>
      </div>
    );
  }

  const periods: SlotPeriod[] = ["Morning", "Afternoon", "Evening"];

  return (
    <div className="space-y-6">
      {periods.map((period) => {
        const slots = day.slots.filter((s) => s.period === period);
        if (slots.length === 0) return null;
        const { icon: Icon, gradient } = PERIOD_META[period];

        return (
          <div key={period}>
            <div className="mb-3 flex items-center gap-2">
              <Icon className={cn("h-4 w-4", gradient)} />
              <h4 className="text-sm font-semibold text-foreground">{period}</h4>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {slots.map((slot) => {
                const isSelected = slot.start === selectedStart;
                return (
                  <motion.button
                    key={slot.start}
                    type="button"
                    disabled={slot.booked}
                    onClick={() => onSelect(slot)}
                    whileTap={{ scale: slot.booked ? 1 : 0.97 }}
                    className={cn(
                      "flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2.5 text-left transition-all",
                      slot.booked
                        ? "cursor-not-allowed border-border bg-muted text-muted-foreground"
                        : isSelected
                          ? "border-primary bg-primary text-primary-foreground shadow-soft"
                          : "border-border bg-card hover:border-primary/50 hover:bg-accent",
                    )}
                  >
                    <span className="text-sm font-semibold">{slot.label}</span>
                    <span
                      className={cn(
                        "text-[11px] font-medium",
                        slot.booked
                          ? "text-destructive"
                          : isSelected
                            ? "text-primary-foreground/80"
                            : "text-success",
                      )}
                    >
                      {slot.booked ? "Booked" : "Available"}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
