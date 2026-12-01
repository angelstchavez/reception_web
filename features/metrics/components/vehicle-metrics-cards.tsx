"use client";

import { StatCard } from "@/components/data/stat-card";
import { formatInt } from "@/lib/format/number";
import type { VehicleMetricsRead } from "@/types";

export function VehicleMetricsCards({
  data,
  loading,
}: {
  data?: VehicleMetricsRead;
  loading: boolean;
}) {
  return (
    <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
      <StatCard label="Vehículos dentro" value={formatInt(data?.vehicles_currently_inside)} hint="Estado actual" loading={loading} />
      <StatCard label="Intentos" value={formatInt(data?.access_attempts_count)} hint="En el rango" loading={loading} />
      <StatCard label="No autorizados" value={formatInt(data?.unauthorized_vehicles_count)} hint="En el rango" loading={loading} />
      <StatCard label="Tipos" value={formatInt(data?.distribution_by_vehicle_type?.length)} hint="Categorías" loading={loading} />
    </div>
  );
}
