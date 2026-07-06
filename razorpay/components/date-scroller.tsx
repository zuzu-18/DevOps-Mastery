"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import type { DaySchedule } from "@/types";

interface DateScrollerProps {
  days: DaySchedule[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
}

export function DateScroller({
  days,
  selectedDate,
  onSelect,
}: DateScrollerProps) {
  return (
    <div
      className="flex gap-3 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:thin]"
      role="listbox"
      aria-label="Select appointment date"
    >
      {days.map((day) => {
        const isSelected = day.date === selectedDate;
        const isFull = !day.hasAvailability;

        return (
          <motion.button
            key={day.date}
            type="button"
            role="option"
            aria-selected={isSelected}
            disabled={isFull}
            onClick={() => onSelect(day.date)}
            whileTap={{ scale: 0.96 }}
            className={cn(
              "flex min-w-[72px] shrink-0 flex-col items-center gap-1 rounded-xl border px-3 py-3 text-center transition-all",
              isSelected
                ? "border-primary bg-primary text-primary-foreground shadow-soft"
                : "border-border bg-card hover:border-primary/40 hover:bg-accent",
              isFull && "cursor-not-allowed opacity-40 hover:border-border hover:bg-card",
            )}
          >
            <span
              className={cn(
                "text-xs font-medium",
                isSelected ? "text-primary-foreground/80" : "text-muted-foreground",
              )}
            >
              {day.weekdayShort}
            </span>
            <span className="text-lg font-bold leading-none">{day.dayNumber}</span>
            <span
              className={cn(
                "text-xs",
                isSelected ? "text-primary-foreground/80" : "text-muted-foreground",
              )}
            >
              {day.monthShort}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
