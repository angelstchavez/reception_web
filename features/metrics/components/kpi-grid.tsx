"use client";

import { StatCard } from "@/components/data/stat-card";
import { formatInt, formatMinutes } from "@/lib/format/number";

import { sumHours } from "../lib/normalize";
import type { HourlyPoint } from "../types";

export function KpiGrid({
  loading,
  peopleInside,
  entries,
  exits,
  avgStay,
  denied,
  hours,
}: {
  loading: boolean;
  peopleInside: number | null | undefined;
  entries: number | null | undefined;
  exits: number | null | undefined;
  avgStay: number | null | undefined;
  denied: number | null | undefined;
  hours: HourlyPoint[];
}) {
  const totalEntries = entries ?? sumHours(hours, "entries");
  const totalExits = exits ?? sumHours(hours, "exits");

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
      <StatCard
        label="Personas dentro ahora"
        value={formatInt(peopleInside)}
        hint="Estado en vivo, no depende del rango"
        loading={loading}
      />
      <StatCard
        label="Entradas del rango"
        value={formatInt(totalEntries)}
        loading={loading}
      />
      <StatCard
        label="Salidas del rango"
        value={formatInt(totalExits)}
        loading={loading}
      />
      <StatCard
        label="Permanencia promedio"
        value={formatMinutes(avgStay)}
        hint="— si no hay datos suficientes"
        loading={loading}
      />
      <StatCard
        label="Accesos denegados"
        value={formatInt(denied)}
        href="/events?type=access_denied"
        loading={loading}
      />
    </div>
  );
}
