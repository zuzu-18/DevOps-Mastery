# MediCare — Hospital Doctor Appointment Booking System

A production-quality, mobile-first doctor appointment booking platform built with
**Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **ShadCN UI**,
**Framer Motion**, **React Hook Form + Zod**, **Zustand**, and a real
**Razorpay** payment integration (with an automatic mock-payment fallback).

The UI takes design cues from Apollo, Practo, and Aster — a clean white /
medical-blue theme, soft shadows, rounded cards, smooth animations, skeleton
loaders, dark mode, and accessible components.

---

## ✨ Features

- **Email & Mobile verification** with dummy OTP (any value accepted), success
  modals, and a visual 02:00 countdown.
- **Doctor schedule** with a horizontally scrollable 30-day date picker.
- **Slot selection** split into Morning / Afternoon / Evening (1-hour slots),
  with Available / Booked states (booked slots disabled) and an empty state.
- **Existing patient** and **New patient** booking tabs with full Zod validation
  and inline field errors.
- **Appointment summary modal** with a generated token number.
- **Production-grade Razorpay payments**:
  - `/api/create-order` — creates the order (mock fallback when no keys).
  - `/api/verify-payment` — **server-side HMAC signature verification** + auto
    capture. The client is never trusted to declare a payment successful.
  - `/api/order-status` — authoritative status fetched directly from Razorpay;
    powers reload-safe confirmation and stranded-payment recovery.
  - `/api/razorpay-webhook` — signature-verified webhook (the browser-independent
    source of truth; essential for mobile/UPI).
  - `/api/payment-callback` — redirect-mode fallback for reliable mobile flows.
  - **Automatic recovery**: if the browser callback never fires (common on mobile
    UPI app-switch), the app detects the pending order on next load, confirms it
    with Razorpay, and completes the booking — so debited payments are never lost.
  - If no real keys are configured, the app runs in **mock payment mode**.
- **Mock SMS + Email** notifications after a successful payment.
- **Success page** with an animated checkmark, full booking summary, and a
  **downloadable PDF receipt** (generated client-side with jsPDF).
- **Zustand** store persisted to `localStorage`.
- Progress **stepper**, sticky **header**, **dark mode**, **toasts**, **loading
  states**, and an **error boundary**.

---

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

The app works immediately with **no configuration** (mock payment mode).

### Enable real Razorpay payments

Copy the example env file and add your TEST keys from the
[Razorpay dashboard](https://dashboard.razorpay.com/app/keys):

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_xxxxxxxxxxxxxx
RAZORPAY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
```

Restart the dev server. The booking flow will now open the real Razorpay
checkout widget. Use Razorpay's
[test cards](https://razorpay.com/docs/payments/payments/test-card-details/)
to simulate a payment.

### Going live (production checklist)

Real payments — especially **mobile UPI** — are unreliable if you depend only on
the in-browser success callback (the app switches to a banking app and the
callback often never fires, even though money is debited). This project handles
that with server-side verification, a webhook, and automatic recovery. To run it
properly in production:

1. **Use a public HTTPS domain.** Razorpay live webhooks and `callback_url`
   require HTTPS.
2. **Configure the webhook** in the Razorpay dashboard
   (Settings → Webhooks → Add New Webhook):
   - URL: `https://your-domain/api/razorpay-webhook`
   - Secret: set the same value in `RAZORPAY_WEBHOOK_SECRET`
   - Events: `payment.captured`, `payment.failed`, `order.paid`
3. **Enable redirect mode** (recommended for mobile) by setting
   `NEXT_PUBLIC_RAZORPAY_CALLBACK_URL=https://your-domain/api/payment-callback`.
4. **Turn on Auto-Capture** in the dashboard (Settings → Payment Capture →
   Automatic). The server also captures authorized payments defensively.
5. **Persist orders in a real database.** This codebase verifies every payment
   against Razorpay's API (stateless, no data loss), but a production system
   should also record bookings/payments in a DB (Postgres/MySQL) and reconcile
   them from the webhook. Swap that into `/api/razorpay-webhook` and the
   `resolveOrderPayment` helper.

#### How a payment is confirmed (the safe path)

```
create-order ──▶ checkout ──▶ verify-payment (HMAC + capture) ──▶ /success
                    │
                    └── (mobile/tab lost) ──▶ on next load:
                          order-status (asks Razorpay directly) ──▶ /success
                    │
                    └── webhook (server-to-server) ──▶ source of truth
```

A booking is only marked successful after the **server** confirms the payment —
never on the client's word alone.

---

## 🗂️ Project Structure

```
app/
  api/create-order/route.ts   Razorpay order API (with mock fallback)
  doctor-schedule/            Page 2 — schedule + slots
  appointment/                Page 3 — patient details + payment
  success/                    Confirmation + PDF receipt
  page.tsx                    Page 1 — verification
  layout.tsx  globals.css  error.tsx  loading.tsx
components/
  ui/                         ShadCN primitives
  forms/                      Verification & patient forms, dialogs
  header / stepper / doctor-card / date-scroller / slot-grid ...
hooks/                        use-countdown, use-mounted, use-razorpay-payment
store/                        Zustand booking store (persisted)
lib/                          utils, constants, validations, razorpay, receipt
services/                     doctor data + mock notifications
types/                        Shared TypeScript types
```

---

## 🧪 The Booking Flow

1. **/** — Verify email + mobile (enter any OTP) → Proceed.
2. **/doctor-schedule** — Pick a date, pick an available slot → Continue.
3. **/appointment** — Choose Existing / New patient, fill the form, accept terms
   → Confirm Appointment → review summary → Proceed To Payment.
4. **Razorpay** (or mock) completes the payment.
5. **/success** — See confirmation, download the PDF receipt, or book another.

---

> ⚠️ Demo only. No real medical service, OTPs, SMS, or emails are involved.
> Razorpay payments are real only when valid keys are supplied.
