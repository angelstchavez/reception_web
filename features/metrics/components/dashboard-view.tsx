"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { CarFront, Clock3, RefreshCw, ShieldAlert, Users } from "lucide-react";

import { ChartCard } from "@/components/data/chart-card";
import { ChartSkeleton } from "@/components/data/chart-skeleton";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/data/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useUrlState } from "@/hooks/use-url-state";
import { formatInt, formatMinutes } from "@/lib/format/number";
import { RecentEventsCard } from "@/features/events/components/recent-events-card";
import { useAuth } from "@/features/auth/auth-provider";

import { useAccessMetrics, useAttendanceMetrics, useVehicleMetrics } from "../hooks/use-access-metrics";
import {
  busiestHourLabel,
  fillHours,
  normalizeDays,
  normalizeDenials,
  normalizePoints,
  normalizeRoles,
  sumHours,
} from "../lib/normalize";
import { presetToRange } from "../lib/range";
import type { RangePreset } from "../types";
import { DateRangePicker } from "./date-range-picker";

const HourlyFlowChart = dynamic(
  () => import("./hourly-flow-chart").then((m) => m.HourlyFlowChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-64 border-0 p-0" /> },
);
const DailyEntriesChart = dynamic(
  () => import("./daily-entries-chart").then((m) => m.DailyEntriesChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-64 border-0 p-0" /> },
);
const RoleDistributionChart = dynamic(
  () => import("./role-distribution-chart").then((m) => m.RoleDistributionChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-64 border-0 p-0" /> },
);
const AccessPointChart = dynamic(
  () => import("./access-point-chart").then((m) => m.AccessPointChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-64 border-0 p-0" /> },
);

function isPreset(v: string): v is RangePreset {
  return v === "today" || v === "7d" || v === "30d" || v === "month";
}

export function DashboardView() {
  const { user } = useAuth();
  const [urlState, setUrlState] = useUrlState();
  const preset = typeof urlState.range === "string" ? urlState.range : "today";
  const from = typeof urlState.from === "string" ? urlState.from : "";
  const to = typeof urlState.to === "string" ? urlState.to : "";

  useEffect(() => {
    if (from && to) return;
    const r = presetToRange(isPreset(preset) ? preset : "today");
    setUrlState({ range: preset, from: r.from, to: r.to });
  }, [from, to, preset, setUrlState]);

  const range = useMemo(() => {
    if (from && to) return { from, to };
    return presetToRange(isPreset(preset) ? preset : "today");
  }, [from, to, preset]);

  const onRangeChange = (r: { from: string; to: string }, p: RangePreset | "custom") => {
    setUrlState({ range: p, from: r.from, to: r.to });
  };

  const live = preset === "today";
  const refreshInterval = live ? 60_000 : undefined;
  const access = useAccessMetrics(range, { refreshInterval });
  const vehicles = useVehicleMetrics(range, { refreshInterval });
  const attendance = useAttendanceMetrics(range, { refreshInterval });

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  useEffect(() => {
    if (!access.data) return;
    const id = window.setTimeout(() => setLastUpdated(new Date()), 0);
    return () => window.clearTimeout(id);
  }, [access.data]);

  const hours = useMemo(
    () => fillHours(access.data?.entries_by_hour, access.data?.exits_by_hour),
    [access.data?.entries_by_hour, access.data?.exits_by_hour],
  );
  const days = useMemo(() => normalizeDays(access.data?.entries_by_day), [access.data?.entries_by_day]);
  const roles = useMemo(
    () => normalizeRoles(access.data?.distribution_by_role),
    [access.data?.distribution_by_role],
  );
  const points = useMemo(
    () => normalizePoints(access.data?.access_by_point).slice(0, 8),
    [access.data?.access_by_point],
  );
  const denials = useMemo(() => normalizeDenials(access.data?.denied_reasons), [access.data?.denied_reasons]);

  const totalEntries = sumHours(hours, "entries");
  const totalExits = sumHours(hours, "exits");
  const totalDenials = denials.reduce((acc, item) => acc + item.count, 0);
  const busyLabel = busiestHourLabel(access.data?.busiest_hour);
  const noActivity =
    !!access.data &&
    hours.every((p) => p.entries === 0 && p.exits === 0) &&
    (access.data.people_currently_inside ?? 0) === 0;

  const refreshing = access.isValidating || vehicles.isValidating || attendance.isValidating;
  const refreshAll = () => {
    void Promise.all([access.mutate(), vehicles.mutate(), attendance.mutate()]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Resumen operativo del campus. Las personas dentro son estado en vivo; el resto responde al rango seleccionado."
      >
        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker value={range} onChange={onRangeChange} />
          <Button variant="outline" size="icon" onClick={refreshAll} aria-label="Actualizar métricas">
            <RefreshCw className={refreshing ? "animate-spin" : ""} aria-hidden />
          </Button>
        </div>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {lastUpdated ? (
          <span aria-live="polite" aria-atomic="true">
            Actualizado {formatDistanceToNow(lastUpdated, { addSuffix: true })}
          </span>
        ) : null}
        {busyLabel ? <Badge variant="secondary">Hora pico: {busyLabel}</Badge> : null}
        <Badge variant="outline">Rango: {range.from} a {range.to}</Badge>
      </div>

      {access.error && !access.data ? (
        <ErrorState error={access.error} onRetry={() => void access.mutate()} />
      ) : (
        <>
          <section aria-labelledby="access-overview" className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" aria-hidden />
              <h2 id="access-overview" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Acceso peatonal
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <StatCard label="Personas dentro" value={formatInt(access.data?.people_currently_inside)} hint="Estado en vivo" loading={access.isLoading && !access.data} />
              <StatCard label="Entradas" value={formatInt(totalEntries)} hint="Total en el rango" loading={access.isLoading && !access.data} />
              <StatCard label="Salidas" value={formatInt(totalExits)} hint="Total en el rango" loading={access.isLoading && !access.data} />
              <StatCard label="Permanencia promedio" value={formatMinutes(access.data?.average_stay_minutes)} hint="Tiempo dentro del campus" loading={access.isLoading && !access.data} />
              <StatCard label="Rechazos" value={formatInt(totalDenials)} hint="Accesos denegados" loading={access.isLoading && !access.data} />
            </div>
          </section>

          <section aria-labelledby="ops-overview" className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-4 text-muted-foreground" aria-hidden />
              <h2 id="ops-overview" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Operación general
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Vehículos dentro" value={formatInt(vehicles.data?.vehicles_currently_inside)} hint="Estado actual" loading={vehicles.isLoading && !vehicles.data} />
              <StatCard label="Intentos vehiculares" value={formatInt(vehicles.data?.access_attempts_count)} hint="En el rango" loading={vehicles.isLoading && !vehicles.data} />
              <StatCard label="Alertas académicas" value={formatInt(attendance.data?.students_inside_but_absent_count)} hint="Dentro del campus pero ausentes" loading={attendance.isLoading && !attendance.data} />
              <StatCard label="Ausencias" value={formatInt(attendance.data?.absences_count)} hint="En el rango" loading={attendance.isLoading && !attendance.data} />
            </div>
          </section>

          {noActivity ? (
            <EmptyState title="Sin actividad en el rango" description="No se registraron entradas ni salidas en el período seleccionado." />
          ) : null}

          <div className="grid gap-4 xl:grid-cols-3">
            <ChartCard
              className="xl:col-span-2"
              title="Flujo por hora"
              description={busyLabel ? `Hora pico del rango: ${busyLabel}.` : "Entradas y salidas por hora."}
              loading={access.isLoading && !access.data}
              isEmpty={!access.isLoading && hours.every((p) => p.entries === 0 && p.exits === 0)}
            >
              <HourlyFlowChart data={hours} busiest={access.data?.busiest_hour} />
            </ChartCard>

            <ChartCard
              title="Distribución por rol"
              description="Quiénes ingresaron en el rango."
              loading={access.isLoading && !access.data}
              isEmpty={!access.isLoading && roles.length === 0}
            >
              <RoleDistributionChart data={roles} />
            </ChartCard>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <ChartCard
              title="Entradas por día"
              description="Tendencia diaria de entradas."
              loading={access.isLoading && !access.data}
              isEmpty={!access.isLoading && days.length === 0}
            >
              <DailyEntriesChart data={days} />
            </ChartCard>

            <ChartCard
              title="Accesos por punto"
              description="Puntos con mayor volumen."
              loading={access.isLoading && !access.data}
              isEmpty={!access.isLoading && points.length === 0}
            >
              <AccessPointChart data={points} />
            </ChartCard>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <ChartCard
              title="Resumen rápido"
              description="Indicadores útiles para operación diaria."
              loading={access.isLoading && !access.data}
            >
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-0.5 size-4 text-muted-foreground" aria-hidden />
                  <div>
                    <p className="font-medium">Permanencia promedio</p>
                    <p className="text-muted-foreground">{formatMinutes(access.data?.average_stay_minutes)} por visita en el rango.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CarFront className="mt-0.5 size-4 text-muted-foreground" aria-hidden />
                  <div>
                    <p className="font-medium">Acceso vehicular</p>
                    <p className="text-muted-foreground">{formatInt(vehicles.data?.unauthorized_vehicles_count)} intentos no autorizados en el rango.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 size-4 text-muted-foreground" aria-hidden />
                  <div>
                    <p className="font-medium">Asistencia</p>
                    <p className="text-muted-foreground">{formatInt(attendance.data?.late_arrivals_count)} llegadas tarde y {formatInt(attendance.data?.absences_count)} ausencias.</p>
                  </div>
                </div>
              </div>
            </ChartCard>

            {(user?.role === "admin" || user?.role === "guard") ? (
              <div className="xl:col-span-2">
                <RecentEventsCard />
              </div>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
