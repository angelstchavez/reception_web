import { Suspense } from "react";
import { ChartSkeleton } from "@/components/data/chart-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportsView } from "@/features/metrics/components/reports-view";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <ChartSkeleton key={i} />
          ))}
        </div>
      }
    >
      <ReportsView />
    </Suspense>
  );
}
