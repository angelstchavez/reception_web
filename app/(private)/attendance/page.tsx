import { Suspense } from "react";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { AttendanceView } from "@/features/attendance/components/attendance-view";

export default function Page() {
  return <Suspense fallback={<div className="space-y-6"><TableSkeleton rows={8} columns={6} /></div>}><AttendanceView /></Suspense>;
}
