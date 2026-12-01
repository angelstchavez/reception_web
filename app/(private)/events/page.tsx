import { Suspense } from "react";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { EventsView } from "@/features/events/components/events-view";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <TableSkeleton rows={12} columns={6} />
        </div>
      }
    >
      <EventsView />
    </Suspense>
  );
}
