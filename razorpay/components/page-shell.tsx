import { Stepper } from "@/components/stepper";
import { cn } from "@/lib/utils";

interface PageShellProps {
  step: number;
  children: React.ReactNode;
  className?: string;
  /** Hide the stepper (e.g. success page). */
  hideStepper?: boolean;
}

export function PageShell({
  step,
  children,
  className,
  hideStepper = false,
}: PageShellProps) {
  return (
    <div className="container max-w-3xl py-6 sm:py-10">
      {!hideStepper && (
        <div className="mb-8">
          <Stepper current={step} />
        </div>
      )}
      <div className={cn("animate-fade-in", className)}>{children}</div>
    </div>
  );
}
