"use client";

import type { RazorpayCheckoutResponse } from "@/types";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpayCheckoutResponse) => void;
  modal?: { ondismiss?: () => void };
  callback_url?: string;
  redirect?: boolean;
}

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

/** Lazily inject the Razorpay checkout script. Resolves once available. */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface OpenCheckoutParams {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string; contact?: string };
  onSuccess: (response: RazorpayCheckoutResponse) => void;
  onDismiss: () => void;
}

export async function openRazorpayCheckout(params: OpenCheckoutParams) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error("Failed to load Razorpay checkout. Check your connection.");
  }

  // When a public HTTPS callback URL is configured, use Razorpay's redirect
  // mode — far more reliable for mobile/UPI app-switch flows than the
  // in-browser handler. The handler stays as the desktop fast-path otherwise.
  const callbackUrl = process.env.NEXT_PUBLIC_RAZORPAY_CALLBACK_URL;

  const rzp = new window.Razorpay({
    key: params.keyId,
    amount: params.amount,
    currency: params.currency,
    name: params.name,
    description: params.description,
    order_id: params.orderId,
    prefill: params.prefill,
    theme: { color: "#2563eb" },
    handler: params.onSuccess,
    modal: { ondismiss: params.onDismiss },
    ...(callbackUrl
      ? { callback_url: callbackUrl, redirect: true }
      : {}),
  });
  rzp.open();
}
