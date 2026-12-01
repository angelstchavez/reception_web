"use client";

import { StatCard } from "@/components/data/stat-card";
import { formatInt, formatMinutes } from "@/lib/format/number";
import type { AttendanceMetricsRead } from "@/types";

export function AttendanceMetricsCards({
  data,
  loading,
}: {
  data?: AttendanceMetricsRead;
  loading: boolean;
}) {
  return (
    <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
      <StatCard label="Llegadas tarde" value={formatInt(data?.late_arrivals_count)} hint="En el rango" loading={loading} />
      <StatCard label="Ausencias" value={formatInt(data?.absences_count)} hint="En el rango" loading={loading} />
      <StatCard label="Permanencia" value={formatMinutes(data?.average_class_stay_minutes)} hint="Promedio en clase" loading={loading} />
      <StatCard label="Dentro ausentes" value={formatInt(data?.students_inside_but_absent_count)} hint="En campus" loading={loading} />
    </div>
  );
}
