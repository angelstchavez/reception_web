import { Suspense } from "react";

import { TableSkeleton } from "@/components/data/table-skeleton";
import { AcademicView } from "@/features/academic/components/academic-view";

export default function Page() {
  return (
    <Suspense fallback={<div className="space-y-6"><TableSkeleton rows={8} columns={5} /></div>}>
      <AcademicView />
    </Suspense>
  );
}
