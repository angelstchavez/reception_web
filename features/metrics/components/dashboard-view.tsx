/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { RefreshCw } from "lucide-react";

import { ChartCard } from "@/components/data/chart-card";
import { ChartSkeleton } from "@/components/data/chart-skeleton";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { useUrlState } from "@/hooks/use-url-state";
import { toApiDate } from "@/lib/format/date";
import { RecentEventsCard } from "@/features/events/components/recent-events-card";
import { useAuth } from "@/features/auth/auth-provider";

import { useAccessMetrics } from "../hooks/use-access-metrics";
import {
  busiestHourLabel,
  fillHours,
  normalizeDays,
  normalizeDenials,
  normalizePoints,
  normalizeRoles,
} from "../lib/normalize";
import { dayCount } from "../lib/range";
import type { DateRange } from "../types";
import { DateRangePicker } from "./date-range-picker";
import { DenialReasonsList } from "./denial-reasons-card";
import { KpiGrid } from "./kpi-grid";

const HourlyFlowChart = dynamic(
  () => import("./hourly-flow-chart").then((m) => m.HourlyFlowChart),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

const DailyEntriesChart = dynamic(
  () => import("./daily-entries-chart").then((m) => m.DailyEntriesChart),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

const RoleDistributionChart = dynamic(
  () =>
    import("./role-distribution-chart").then((m) => m.RoleDistributionChart),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

const AccessPointChart = dynamic(
  () => import("./access-point-chart").then((m) => m.AccessPointChart),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

export function DashboardView() {
  const [urlState, setUrlState] = useUrlState();
  const { user } = useAuth();

  const range: DateRange = useMemo(
    () => ({
      from: urlState.from ?? toApiDate(new Date()),
      to: urlState.to ?? urlState.from ?? toApiDate(new Date()),
    }),
    [urlState.from, urlState.to],
  );

  const { data, error, isLoading, isValidating, mutate } = useAccessMetrics(
    range,
    {
      refreshInterval: 30_000,
    },
  );

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    if (data) setLastUpdated(new Date());
  }, [data]);

  // Tick para refrescar el "hace X" sin depender de re-render por SWR.
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  const hours = useMemo(
    () => fillHours(data?.entries_by_hour, data?.exits_by_hour),
    [data],
  );

  const days = useMemo(() => normalizeDays(data?.entries_by_day), [data]);

  const roles = useMemo(
    () => normalizeRoles(data?.distribution_by_role),
    [data],
  );

  const points = useMemo(() => normalizePoints(data?.access_by_point), [data]);

  const denial = useMemo(() => normalizeDenials(data?.denied_reasons), [data]);

  const showDailyChart = dayCount(range) > 1;
  const peak = busiestHourLabel(data?.busiest_hour);

  const updatedLabel = lastUpdated
    ? `Actualizado ${formatDistanceToNow(lastUpdated, {
        addSuffix: true,
      })}`
    : "Cargando…";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard operativo"
        description="Estado del flujo de accesos en el rango seleccionado."
        actions={
          <>
            <span
              className="hidden text-xs text-muted-foreground sm:inline"
              aria-live="polite"
            >
              {updatedLabel}
            </span>

            <DateRangePicker
              value={range}
              onChange={(r) => setUrlState({ from: r.from, to: r.to })}
            />

            <Button
              variant="outline"
              size="icon"
              onClick={() => mutate()}
              disabled={isValidating}
              aria-label="Actualizar datos"
            >
              <RefreshCw
                className={isValidating ? "animate-spin" : undefined}
              />
            </Button>
          </>
        }
      />

      {error ? (
        <ErrorState error={error} onRetry={() => mutate()} />
      ) : !isLoading && !data ? (
        <EmptyState
          title="Sin métricas para el rango"
          description="Prueba con otro rango de fechas."
        />
      ) : (
        <>
          <KpiGrid
            loading={isLoading}
            peopleInside={data?.people_currently_inside}
            entries={undefined}
            exits={undefined}
            avgStay={data?.average_stay_minutes}
            denied={data?.denied_access_count}
            hours={hours}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard
              title="Flujo por hora"
              description={
                peak
                  ? `Hora pico: ${peak}`
                  : "Entradas vs salidas por hora del día."
              }
              loading={isLoading}
            >
              <HourlyFlowChart data={hours} busiest={data?.busiest_hour} />
            </ChartCard>

            <ChartCard
              title="Distribución por rol · ahora"
              description="Estado en vivo, no depende del rango."
              loading={isLoading}
              isEmpty={!roles.length}
            >
              <RoleDistributionChart data={roles} />
            </ChartCard>
          </div>

          {showDailyChart ? (
            <ChartCard
              title="Entradas por día"
              description="Agregado diario del rango seleccionado."
              loading={isLoading}
              isEmpty={!days.length}
            >
              <DailyEntriesChart data={days} />
            </ChartCard>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard
              title="Accesos por punto de acceso"
              description="Los pasos vehiculares sin punto asignado no se cuentan aquí."
              loading={isLoading}
              isEmpty={!points.length}
            >
              <AccessPointChart data={points} />
            </ChartCard>

            <ChartCard
              title="Motivos de rechazo"
              loading={isLoading}
              isEmpty={!denial.length}
            >
              <DenialReasonsList data={denial} />
            </ChartCard>
          </div>

          <RecentEventsCard enabled={user?.role === "admin"} />
        </>
      )}
    </div>
  );
}
