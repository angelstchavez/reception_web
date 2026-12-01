import { Suspense } from "react";

import { TableSkeleton } from "@/components/data/table-skeleton";
import { VehicleAccessView } from "@/features/vehicle-access/components/vehicle-access-view";

export default function Page() {
  return (
    <Suspense fallback={<div className="space-y-6"><TableSkeleton rows={8} columns={7} /></div>}>
      <VehicleAccessView />
    </Suspense>
  );
}
