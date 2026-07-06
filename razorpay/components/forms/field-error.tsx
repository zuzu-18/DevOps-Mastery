"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

export function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence mode="wait">
      {message ? (
        <motion.p
          key={message}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-1.5 flex items-center gap-1 text-xs font-medium text-destructive"
          role="alert"
        >
          <AlertCircle className="h-3.5 w-3.5" />
          {message}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}
