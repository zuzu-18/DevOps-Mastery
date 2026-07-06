import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number as Indian Rupee currency, e.g. 300 -> "₹300" */
export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** Convert seconds to mm:ss, e.g. 120 -> "02:00" */
export function formatTimer(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Deterministic pseudo-random in [0,1) from a numeric seed (so SSR/CSR match). */
export function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/** Generate a token number, e.g. "APT1024" */
export function generateTokenNumber(seed?: number): string {
  const base = seed ?? 1024;
  return `APT${1000 + (base % 9000)}`;
}
