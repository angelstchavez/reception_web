import { Suspense } from "react";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { GroupsView } from "@/features/groups/components/groups-view";

export default function Page() {
  return <Suspense fallback={<div className="space-y-6"><TableSkeleton rows={8} columns={6} /></div>}><GroupsView /></Suspense>;
}
