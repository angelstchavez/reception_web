import { Suspense } from "react";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { UsersView } from "@/features/users/components/users-view";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <TableSkeleton rows={8} columns={6} />
        </div>
      }
    >
      <UsersView />
    </Suspense>
  );
}
