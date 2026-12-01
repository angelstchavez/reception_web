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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Llegadas tarde"
        value={formatInt(data?.late_arrivals_count)}
        hint="En el rango seleccionado"
        loading={loading}
      />
      <StatCard
        label="Ausencias"
        value={formatInt(data?.absences_count)}
        hint="En el rango seleccionado"
        loading={loading}
      />
      <StatCard
        label="Permanencia en clase"
        value={formatMinutes(data?.average_class_stay_minutes)}
        hint="Promedio"
        loading={loading}
      />
      <StatCard
        label="Dentro pero ausentes"
        value={formatInt(data?.students_inside_but_absent_count)}
        hint="Dentro del campus, ausentes en clase"
        loading={loading}
      />
    </div>
  );
}
