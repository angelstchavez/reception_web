"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo } from "react";
import { AlertCircle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ChartCard } from "@/components/data/chart-card";
import { ChartSkeleton } from "@/components/data/chart-skeleton";
import { ErrorState } from "@/components/data/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/data/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUrlState } from "@/hooks/use-url-state";
import { formatInt, formatMinutes } from "@/lib/format/number";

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
import { dayCount, presetToRange } from "../lib/range";
import { metricsToCsv } from "../lib/export-csv";
import type { DateRange, RangePreset, RateRow } from "../types";
import { DateRangePicker } from "./date-range-picker";
import { ExportMenu } from "./export-menu";
import { ReportSection } from "./report-section";
import { DenialReasonsList } from "./denial-reasons-card";
import { PeakHoursTable } from "./peak-hours-table";
import { VehicleMetricsCards } from "./vehicle-metrics-cards";
import { AttendanceMetricsCards } from "./attendance-metrics-cards";
import { AttendanceRateTable } from "./attendance-rate-table";
import { LowAttendanceTable } from "./low-attendance-table";

const HourlyFlowChart = dynamic(() => import("./hourly-flow-chart").then((m) => m.HourlyFlowChart), {
  ssr: false,
  loading: () => <ChartSkeleton className="h-72 border-0 p-0" />,
});
const DailyEntriesChart = dynamic(() => import("./daily-entries-chart").then((m) => m.DailyEntriesChart), {
  ssr: false,
  loading: () => <ChartSkeleton className="h-72 border-0 p-0" />,
});
const RoleDistributionChart = dynamic(() => import("./role-distribution-chart").then((m) => m.RoleDistributionChart), {
  ssr: false,
  loading: () => <ChartSkeleton className="h-72 border-0 p-0" />,
});
const AccessPointChart = dynamic(() => import("./access-point-chart").then((m) => m.AccessPointChart), {
  ssr: false,
  loading: () => <ChartSkeleton className="h-72 border-0 p-0" />,
});
const VehicleTypeChart = dynamic(() => import("./vehicle-type-chart").then((m) => m.VehicleTypeChart), {
  ssr: false,
  loading: () => <ChartSkeleton className="h-64 border-0 p-0" />,
});

function isPreset(v: string): v is RangePreset {
  return v === "today" || v === "7d" || v === "30d" || v === "month";
}

function toRateRows<T extends { present: number; enrolled: number; rate: number }>(
  items: T[] | undefined,
  id: (item: T) => string,
  label: (item: T) => string,
): RateRow[] {
  return (items ?? []).map((item) => ({
    id: id(item),
    label: label(item),
    present: item.present,
    enrolled: item.enrolled,
    rate: item.rate,
  }));
}

export function ReportsView() {
  const [urlState, setUrlState] = useUrlState();
  const preset = typeof urlState.range === "string" ? urlState.range : "30d";
  const from = typeof urlState.from === "string" ? urlState.from : "";
  const to = typeof urlState.to === "string" ? urlState.to : "";
  const tab = typeof urlState.tab === "string" ? urlState.tab : "access";

  useEffect(() => {
    if (from && to) return;
    const r = presetToRange(isPreset(preset) ? preset : "30d");
    setUrlState({ range: preset, from: r.from, to: r.to });
  }, [from, to, preset, setUrlState]);

  const range: DateRange = useMemo(() => {
    if (from && to) return { from, to };
    return presetToRange(isPreset(preset) ? preset : "30d");
  }, [from, to, preset]);

  const onRangeChange = (r: DateRange, p: RangePreset | "custom") => {
    setUrlState({ range: p, from: r.from, to: r.to });
  };

  const access = useAccessMetrics(range);
  const vehicles = useVehicleMetrics(range);
  const attendance = useAttendanceMetrics(range);

  const hours = useMemo(() => fillHours(access.data?.entries_by_hour, access.data?.exits_by_hour), [access.data]);
  const days = useMemo(() => normalizeDays(access.data?.entries_by_day), [access.data?.entries_by_day]);
  const roles = useMemo(() => normalizeRoles(access.data?.distribution_by_role), [access.data?.distribution_by_role]);
  const points = useMemo(() => normalizePoints(access.data?.access_by_point), [access.data?.access_by_point]);
  const denials = useMemo(() => normalizeDenials(access.data?.denied_reasons), [access.data?.denied_reasons]);

  const totalEntries = sumHours(hours, "entries");
  const totalExits = sumHours(hours, "exits");
  const busyLabel = busiestHourLabel(access.data?.busiest_hour);
  const activeDays = dayCount(range);

  const subjectRows = useMemo(
    () => toRateRows(attendance.data?.attendance_rate_by_subject, (r) => r.subject_id, (r) => r.subject_name),
    [attendance.data?.attendance_rate_by_subject],
  );
  const groupRows = useMemo(
    () => toRateRows(attendance.data?.attendance_rate_by_group, (r) => r.group_id, (r) => r.group_label),
    [attendance.data?.attendance_rate_by_group],
  );
  const studentRows = useMemo<RateRow[]>(
    () =>
      (attendance.data?.attendance_rate_by_student ?? []).slice(0, 15).map((r) => ({
        id: r.student_id,
        label: r.student_name,
        present: r.present,
        enrolled: r.total_sessions,
        rate: r.rate,
      })),
    [attendance.data?.attendance_rate_by_student],
  );
  const teacherRows = useMemo<RateRow[]>(
    () =>
      (attendance.data?.attendance_rate_by_teacher ?? []).map((r) => ({
        id: r.teacher_id,
        label: r.teacher_name,
        present: r.present,
        enrolled: r.total_sessions,
        rate: r.rate,
      })),
    [attendance.data?.attendance_rate_by_teacher],
  );

  const csv = useMemo(() => (access.data ? metricsToCsv(access.data, range) : null), [access.data, range]);
  const anyLoading = access.isLoading || vehicles.isLoading || attendance.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Visualiza métricas de acceso, vehículos y asistencia en un solo lugar. Exporta el resumen de accesos en CSV o PDF."
      >
        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker value={range} onChange={onRangeChange} />
          <ExportMenu
            filename="reporte-accesos"
            fullCsv={csv?.full ?? ""}
            range={range}
            disabled={!access.data}
          />
        </div>
      </PageHeader>

      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        <Badge variant="outline">Rango: {range.from} a {range.to}</Badge>
        <Badge variant="secondary">{activeDays} día{activeDays === 1 ? "" : "s"}</Badge>
        {busyLabel ? <Badge variant="secondary">Hora pico: {busyLabel}</Badge> : null}
      </div>

      <Tabs value={tab} onValueChange={(v) => setUrlState({ tab: v })} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 md:w-fit">
          <TabsTrigger value="access">Accesos</TabsTrigger>
          <TabsTrigger value="vehicles">Vehículos</TabsTrigger>
          <TabsTrigger value="attendance">Asistencia</TabsTrigger>
        </TabsList>

        <TabsContent value="access" className="space-y-6">
          {access.error && !access.data ? (
            <ErrorState error={access.error} onRetry={() => void access.mutate()} />
          ) : (
            <>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 xl:grid-cols-5">
                <StatCard label="Personas dentro" value={formatInt(access.data?.people_currently_inside)} hint="En vivo" loading={access.isLoading && !access.data} />
                <StatCard label="Entradas" value={formatInt(totalEntries)} hint="Rango" loading={access.isLoading && !access.data} />
                <StatCard label="Salidas" value={formatInt(totalExits)} hint="Rango" loading={access.isLoading && !access.data} />
                <StatCard label="Permanencia" value={formatMinutes(access.data?.average_stay_minutes)} hint="Promedio" loading={access.isLoading && !access.data} />
                <StatCard label="Rechazos" value={formatInt(denials.reduce((a, p) => a + p.count, 0))} hint="Rango" loading={access.isLoading && !access.data} />
              </div>

              <div className="grid gap-4 xl:grid-cols-12">
                <ReportSection id="access-flow" title="Flujo por hora" description="Entradas y salidas por hora." className="xl:col-span-8">
                  <ChartCard loading={access.isLoading && !access.data} isEmpty={!access.isLoading && hours.every((h) => h.entries === 0 && h.exits === 0)}>
                    <HourlyFlowChart data={hours} busiest={access.data?.busiest_hour} />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="access-roles" title="Distribución por rol" description="Usuarios que ingresaron." className="xl:col-span-4">
                  <ChartCard loading={access.isLoading && !access.data} isEmpty={!access.isLoading && roles.length === 0}>
                    <RoleDistributionChart data={roles} />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="access-days" title="Entradas por día" description="Tendencia diaria de ingresos." className="xl:col-span-6">
                  <ChartCard loading={access.isLoading && !access.data} isEmpty={!access.isLoading && days.length === 0}>
                    <DailyEntriesChart data={days} />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="access-points" title="Accesos por punto" description="Puntos con mayor volumen." className="xl:col-span-6">
                  <ChartCard loading={access.isLoading && !access.data} isEmpty={!access.isLoading && points.length === 0}>
                    <AccessPointChart data={points} />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="access-denials" title="Motivos de rechazo" description="Razones más frecuentes." className="xl:col-span-5">
                  <ChartCard loading={access.isLoading && !access.data}>
                    <DenialReasonsList data={denials} />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="access-peaks" title="Horas pico" description="Top 5 horas con mayor actividad." className="xl:col-span-7">
                  <ChartCard loading={access.isLoading && !access.data}>
                    <PeakHoursTable hours={hours} />
                  </ChartCard>
                </ReportSection>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="vehicles" className="space-y-6">
          {vehicles.error && !vehicles.data ? (
            <ErrorState error={vehicles.error} onRetry={() => void vehicles.mutate()} />
          ) : (
            <>
              <VehicleMetricsCards data={vehicles.data} loading={vehicles.isLoading && !vehicles.data} />
              <div className="grid gap-4 xl:grid-cols-12">
                <ReportSection id="vehicle-flow" title="Flujo vehicular por hora" description="Entradas y salidas de vehículos." className="xl:col-span-7">
                  <ChartCard loading={vehicles.isLoading && !vehicles.data} isEmpty={!vehicles.isLoading && fillHours(vehicles.data?.entries_by_hour, vehicles.data?.exits_by_hour).every((h) => h.entries === 0 && h.exits === 0)}>
                    <HourlyFlowChart data={fillHours(vehicles.data?.entries_by_hour, vehicles.data?.exits_by_hour)} />
                  </ChartCard>
                </ReportSection>
                <ReportSection id="vehicle-types" title="Distribución por tipo" description="Tipos de vehículos detectados." className="xl:col-span-5">
                  <ChartCard loading={vehicles.isLoading && !vehicles.data} isEmpty={!vehicles.isLoading && !(vehicles.data?.distribution_by_vehicle_type?.length ?? 0)}>
                    <VehicleTypeChart data={vehicles.data?.distribution_by_vehicle_type ?? []} />
                  </ChartCard>
                </ReportSection>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="attendance" className="space-y-6">
          {attendance.error && !attendance.data ? (
            <ErrorState error={attendance.error} onRetry={() => void attendance.mutate()} />
          ) : (
            <>
              <AttendanceMetricsCards data={attendance.data} loading={attendance.isLoading && !attendance.data} />

              {(attendance.data?.low_attendance_sessions?.length ?? 0) > 0 ? (
                <Alert>
                  <AlertCircle className="size-4" />
                  <AlertTitle>Sesiones con baja asistencia</AlertTitle>
                  <AlertDescription>
                    Se detectaron {attendance.data?.low_attendance_sessions.length} sesiones con baja asistencia en el rango.
                  </AlertDescription>
                </Alert>
              ) : null}

              <div className="grid gap-4 xl:grid-cols-12">
                <ReportSection id="attendance-subjects" title="Asistencia por materia" description="Presentes vs matriculados acumulados." className="xl:col-span-6">
                  <ChartCard loading={attendance.isLoading && !attendance.data}>
                    <AttendanceRateTable rows={subjectRows} labelHeader="Materia" />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="attendance-groups" title="Asistencia por grupo" description="Rendimiento agregado por grupo." className="xl:col-span-6">
                  <ChartCard loading={attendance.isLoading && !attendance.data}>
                    <AttendanceRateTable rows={groupRows} labelHeader="Grupo" />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="attendance-teachers" title="Asistencia por docente" description="Rendimiento agregado por docente." className="xl:col-span-6">
                  <ChartCard loading={attendance.isLoading && !attendance.data}>
                    <AttendanceRateTable rows={teacherRows} labelHeader="Docente" />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="attendance-students" title="Seguimiento por estudiante" description="Top 15 por tasa en el rango." className="xl:col-span-6">
                  <ChartCard loading={attendance.isLoading && !attendance.data}>
                    <AttendanceRateTable rows={studentRows} labelHeader="Estudiante" />
                  </ChartCard>
                </ReportSection>

                <ReportSection id="attendance-low" title="Sesiones con baja asistencia" description="Sesiones que requieren atención." className="xl:col-span-12">
                  <ChartCard loading={attendance.isLoading && !attendance.data}>
                    <LowAttendanceTable rows={attendance.data?.low_attendance_sessions ?? []} />
                  </ChartCard>
                </ReportSection>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {anyLoading && !access.data && !vehicles.data && !attendance.data ? (
        <div className="text-sm text-muted-foreground">Cargando métricas…</div>
      ) : null}
    </div>
  );
}
