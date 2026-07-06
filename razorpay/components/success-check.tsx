"use client";

import { motion } from "framer-motion";

/** Animated circular success checkmark. */
export function SuccessCheck() {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 16 }}
      className="relative flex h-24 w-24 items-center justify-center rounded-full bg-success/10"
    >
      <motion.span
        className="absolute inset-0 rounded-full bg-success/20"
        animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <svg viewBox="0 0 52 52" className="h-14 w-14">
        <motion.circle
          cx="26"
          cy="26"
          r="23"
          fill="none"
          className="stroke-success"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6 }}
        />
        <motion.path
          d="M16 27 L23 34 L37 19"
          fill="none"
          className="stroke-success"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        />
      </svg>
    </motion.div>
  );
}
