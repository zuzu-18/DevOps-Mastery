"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

const STEP_LABELS = [
  "Verify Mobile",
  "Select Slot",
  "Patient Details",
  "Payment",
  "Confirmation",
];

interface StepperProps {
  /** 1-based index of the current step. */
  current: number;
}

export function Stepper({ current }: StepperProps) {
  return (
    <nav aria-label="Booking progress" className="w-full">
      <ol className="flex items-center">
        {STEP_LABELS.map((label, index) => {
          const stepNumber = index + 1;
          const isComplete = stepNumber < current;
          const isActive = stepNumber === current;
          const isLast = index === STEP_LABELS.length - 1;

          return (
            <li
              key={label}
              className={cn("flex items-center", !isLast && "flex-1")}
            >
              <div className="flex flex-col items-center gap-1.5">
                <motion.div
                  initial={false}
                  animate={{ scale: isActive ? 1.1 : 1 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                    isComplete &&
                      "border-success bg-success text-success-foreground",
                    isActive &&
                      "border-primary bg-primary text-primary-foreground shadow-glow",
                    !isComplete &&
                      !isActive &&
                      "border-border bg-muted text-muted-foreground",
                  )}
                  aria-current={isActive ? "step" : undefined}
                >
                  {isComplete ? (
                    <Check className="h-4 w-4" strokeWidth={3} />
                  ) : (
                    stepNumber
                  )}
                </motion.div>
                <span
                  className={cn(
                    "max-w-[68px] text-center text-[11px] font-medium leading-tight sm:max-w-none sm:text-xs",
                    isActive ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {label}
                </span>
              </div>

              {!isLast && (
                <div className="mx-1 mb-5 h-0.5 flex-1 overflow-hidden rounded-full bg-border sm:mx-2">
                  <motion.div
                    initial={false}
                    animate={{ width: isComplete ? "100%" : "0%" }}
                    transition={{ duration: 0.4 }}
                    className="h-full bg-success"
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
