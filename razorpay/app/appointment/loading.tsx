import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container max-w-3xl py-10">
      <Skeleton className="mb-8 h-10 w-full" />
      <Skeleton className="mb-6 h-24 w-full" />
      <Skeleton className="mb-6 h-12 w-full" />
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
