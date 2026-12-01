"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo } from "react";
import { AlertCircle, Download } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/data/chart-card";
import { ChartSkeleton } from "@/components/data/chart-skeleton";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlState } from "@/hooks/use-url-state";

import { useAccessMetrics } from "../hooks/use-access-metrics";
import {
  busiestHourLabel,
  fillHours,
  normalizeDays,
  normalizeDenials,
  normalizePoints,
  normalizeRoles,
  sumHours,
} from "../lib/normalize";
import { dayCount, presetToRange } from "../lib/range";
import {
  downloadCsv,
  metricsToCsv,
  type CsvSectionKey,
} from "../lib/export-csv";
import type { DateRange } from "../types";
import { DateRangePicker } from "./date-range-picker";
import { DenialReasonsList } from "./denial-reasons-card";
import { ExportMenu } from "./export-menu";
import { KpiGrid } from "./kpi-grid";
import { PeakHoursTable } from "./peak-hours-table";
import { ReportSection } from "./report-section";

// Los gráficos usan recharts (pesado): se cargan solo en cliente y bajo demanda.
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

const MAX_DAYS = 90;

function SectionCsvButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      <Download aria-hidden />
      CSV
    </Button>
  );
}

export function ReportsView() {
  const [urlState, setUrlState] = useUrlState();

  const hasUrlRange = !!(urlState.from && urlState.to);
  const defaultRange = useMemo(() => presetToRange("month"), []);

  // Memoizado: antes `range` era un objeto nuevo en cada render y recalculaba
  // `bundle` (el CSV completo) y disparaba efectos innecesarios.
  const range: DateRange = useMemo(
    () => ({
      from: urlState.from ?? defaultRange.from,
      to: urlState.to ?? defaultRange.to,
    }),
    [urlState.from, urlState.to, defaultRange],
  );

  useEffect(() => {
    if (!hasUrlRange) setUrlState({ from: range.from, to: range.to });
  }, [hasUrlRange, range.from, range.to, setUrlState]);

  const { data, error, isLoading, mutate } = useAccessMetrics(range);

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
  const denials = useMemo(() => normalizeDenials(data?.denied_reasons), [data]);

  const bundle = useMemo(
    () => (data ? metricsToCsv(data, range) : null),
    [data, range],
  );

  const tooLong = dayCount(range) > MAX_DAYS;
  const peak = busiestHourLabel(data?.busiest_hour);

  function exportSection(key: CsvSectionKey) {
    if (!bundle) return;
    const content = bundle.bySection[key];
    if (!content) return;
    downloadCsv(`${key}_${range.from}_${range.to}.csv`, content);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reportes de acceso"
        description="Análisis histórico del flujo de accesos. El rango seleccionado se guarda en la URL."
        actions={
          <>
            <DateRangePicker
              value={range}
              onChange={(r) => setUrlState({ from: r.from, to: r.to })}
            />
            <ExportMenu
              filename="reporte_accesos"
              fullCsv={bundle?.full ?? ""}
              range={range}
              disabled={!bundle}
            />
          </>
        }
      />

      {tooLong ? (
        <Alert>
          <AlertCircle aria-hidden />
          <AlertTitle>Rango muy amplio</AlertTitle>
          <AlertDescription>
            {dayCount(range)} días seleccionados. La vista responde, pero el CSV
            y los gráficos son más útiles en rangos de hasta {MAX_DAYS} días.
          </AlertDescription>
        </Alert>
      ) : null}

      {error ? (
        <ErrorState error={error} onRetry={() => mutate()} />
      ) : isLoading && !data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <ChartSkeleton key={i} />
          ))}
        </div>
      ) : !data ? (
        <EmptyState
          title="Sin datos para el rango"
          description="Prueba con otro rango de fechas."
        />
      ) : (
        <>
          <ReportSection
            id="summary"
            title="Resumen del período"
            description="Cifras globales del rango seleccionado."
            actions={
              <SectionCsvButton onClick={() => exportSection("summary")} />
            }
          >
            <KpiGrid
              loading={false}
              peopleInside={data.people_currently_inside}
              entries={sumHours(hours, "entries")}
              exits={sumHours(hours, "exits")}
              avgStay={data.average_stay_minutes}
              denied={data.denied_access_count}
              hours={hours}
            />
          </ReportSection>

          <ReportSection
            id="hourly"
            title="Entradas y salidas por hora"
            description={
              peak
                ? `Hora pico: ${peak}`
                : "Entradas vs salidas por hora del día."
            }
            actions={
              <SectionCsvButton onClick={() => exportSection("hourly")} />
            }
          >
            <ChartCard title="" loading={false}>
              <HourlyFlowChart data={hours} busiest={data.busiest_hour} />
            </ChartCard>
          </ReportSection>

          <ReportSection
            id="peaks"
            title="Picos de demanda"
            description="Las 5 horas con mayor volumen total (entradas + salidas)."
            actions={
              <SectionCsvButton onClick={() => exportSection("peaks")} />
            }
          >
            <div className="overflow-hidden rounded-xl border bg-card">
              <PeakHoursTable hours={hours} />
            </div>
          </ReportSection>

          <ReportSection
            id="daily"
            title="Entradas por día"
            description="Agregado diario del rango seleccionado."
            actions={
              <SectionCsvButton onClick={() => exportSection("daily")} />
            }
          >
            <ChartCard title="" loading={false} isEmpty={!days.length}>
              <DailyEntriesChart data={days} />
            </ChartCard>
          </ReportSection>

          <ReportSection
            id="points"
            title="Accesos por punto"
            description="Los pasos vehiculares sin punto asignado no se cuentan aquí."
            actions={
              <SectionCsvButton onClick={() => exportSection("points")} />
            }
          >
            <ChartCard title="" loading={false} isEmpty={!points.length}>
              <AccessPointChart data={points} />
            </ChartCard>
          </ReportSection>

          <ReportSection
            id="roles"
            title="Distribución por tipo de usuario"
            description="Estado en vivo al momento de la consulta, no depende del rango."
            actions={
              <SectionCsvButton onClick={() => exportSection("roles")} />
            }
          >
            <ChartCard title="" loading={false} isEmpty={!roles.length}>
              <RoleDistributionChart data={roles} />
            </ChartCard>
          </ReportSection>

          <ReportSection
            id="denials"
            title="Accesos rechazados y motivos"
            actions={
              <SectionCsvButton onClick={() => exportSection("denials")} />
            }
          >
            <ChartCard title="" loading={false} isEmpty={!denials.length}>
              <DenialReasonsList data={denials} />
            </ChartCard>
          </ReportSection>
        </>
      )}
    </div>
  );
}
