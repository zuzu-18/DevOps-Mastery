"use client";

import Link from "next/link";
import { HeartPulse } from "lucide-react";

import { HOSPITAL_NAME, HOSPITAL_TAGLINE } from "@/lib/constants";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-3" aria-label={HOSPITAL_NAME}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-blue-500 text-primary-foreground shadow-soft">
            <HeartPulse className="h-6 w-6" strokeWidth={2.25} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-foreground">
              {HOSPITAL_NAME}
            </span>
            <span className="hidden text-xs text-muted-foreground sm:block">
              {HOSPITAL_TAGLINE}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success md:inline-flex">
            24×7 Emergency
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
