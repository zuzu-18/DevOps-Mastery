import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/header";
import { PaymentRecovery } from "@/components/payment-recovery";
import { Toaster } from "@/components/ui/sonner";
import { HOSPITAL_NAME, HOSPITAL_TAGLINE } from "@/lib/constants";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: `${HOSPITAL_NAME} | Book Doctor Appointment`,
    template: `%s | ${HOSPITAL_NAME}`,
  },
  description: HOSPITAL_TAGLINE,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`} suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative flex min-h-dvh flex-col bg-medical-grid">
            <Header />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-border/60 py-6">
              <div className="container text-center text-xs text-muted-foreground">
                © {new Date().getFullYear()} {HOSPITAL_NAME}. For demonstration
                purposes only — not a real medical service.
              </div>
            </footer>
          </div>
          <PaymentRecovery />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
