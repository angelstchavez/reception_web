import { Suspense } from "react";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { BleAttendanceView } from "@/features/ble-attendance/components/ble-attendance-view";

export default function Page() {
  return <Suspense fallback={<div className="space-y-6"><TableSkeleton rows={8} columns={3} /></div>}><BleAttendanceView /></Suspense>;
}
