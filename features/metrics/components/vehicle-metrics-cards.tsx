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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Vehículos dentro"
        value={formatInt(data?.vehicles_currently_inside)}
        hint="Estado actual"
        loading={loading}
      />
      <StatCard
        label="Intentos de acceso"
        value={formatInt(data?.access_attempts_count)}
        hint="En el rango seleccionado"
        loading={loading}
      />
      <StatCard
        label="Accesos no autorizados"
        value={formatInt(data?.unauthorized_vehicles_count)}
        hint="En el rango seleccionado"
        loading={loading}
      />
      <StatCard
        label="Tipos detectados"
        value={formatInt(data?.distribution_by_vehicle_type?.length)}
        hint="Categorías en el rango"
        loading={loading}
      />
    </div>
  );
}
