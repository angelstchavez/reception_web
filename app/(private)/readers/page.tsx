import { Suspense } from "react";

import { TableSkeleton } from "@/components/data/table-skeleton";
import { ReadersView } from "@/features/readers/components/readers-view";

export default function Page() {
  return (
    <Suspense fallback={<div className="space-y-6"><TableSkeleton rows={8} columns={8} /></div>}>
      <ReadersView />
    </Suspense>
  );
}