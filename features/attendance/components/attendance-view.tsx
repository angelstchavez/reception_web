"use client";

import { useMemo } from "react";
import { AlertTriangle, ClipboardCheck } from "lucide-react";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDateTime } from "@/lib/format/date";
import { CLASS_ATTENDANCE_EVENT_LABEL } from "@/lib/format/enums";
import type { AttendanceAlertRead, ClassAttendanceEventRead } from "@/types";

import { useAttendanceAlerts, useClassAttendance } from "../hooks/use-attendance";
import { SessionsPanel } from "./sessions-panel";

export function AttendanceView() {
  const events = useClassAttendance({ limit: 100, offset: 0 });
  const alerts = useAttendanceAlerts({ limit: 100, offset: 0 });

  const eventCols = useMemo<DataTableColumns<ClassAttendanceEventRead>>(
    () => [
      { id: "time", header: "Fecha", cell: ({ row }) => formatDateTime(row.original.scanned_at ?? row.original.occurred_on) },
      { id: "type", header: "Tipo", cell: ({ row }) => CLASS_ATTENDANCE_EVENT_LABEL[row.original.event_type] },
      { id: "student", header: "Estudiante", cell: ({ row }) => row.original.student_id?.slice(0, 8) ?? "—" },
      { id: "block", header: "Bloque", cell: ({ row }) => row.original.schedule_block_id?.slice(0, 8) ?? "—" },
      { id: "reason", header: "Motivo", cell: ({ row }) => row.original.reason ?? "—" },
    ],
    [],
  );

  const alertCols = useMemo<DataTableColumns<AttendanceAlertRead>>(
    () => [
      { id: "detected", header: "Detectada", cell: ({ row }) => formatDateTime(row.original.detected_at) },
      { id: "occurred", header: "Fecha clase", cell: ({ row }) => row.original.occurred_on },
      { id: "student", header: "Estudiante", cell: ({ row }) => row.original.student_id.slice(0, 8) },
      { id: "block", header: "Bloque", cell: ({ row }) => row.original.schedule_block_id.slice(0, 8) },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <PageHeader title="Asistencia" description="Consulta eventos de asistencia y alertas, y gestiona las sesiones de clase." />
      <Tabs defaultValue="events">
        <TabsList><TabsTrigger value="events">Eventos</TabsTrigger><TabsTrigger value="alerts">Alertas</TabsTrigger><TabsTrigger value="sessions">Sesiones</TabsTrigger></TabsList>
        <TabsContent value="events" className="pt-4">
          {events.isLoading && !events.data ? <TableSkeleton rows={8} columns={6} /> : events.error ? <ErrorState error={events.error} onRetry={() => events.mutate()} /> : !events.data?.length ? <EmptyState icon={<ClipboardCheck className="size-6 text-muted-foreground" />} title="Sin eventos" description="No hay eventos de asistencia." /> : <DataTable columns={eventCols} data={events.data} emptyMessage="Sin eventos." />}
        </TabsContent>
        <TabsContent value="alerts" className="pt-4">
          {alerts.isLoading && !alerts.data ? <TableSkeleton rows={8} columns={4} /> : alerts.error ? <ErrorState error={alerts.error} onRetry={() => alerts.mutate()} /> : !alerts.data?.length ? <EmptyState icon={<AlertTriangle className="size-6 text-muted-foreground" />} title="Sin alertas" description="No hay alertas de asistencia." /> : <DataTable columns={alertCols} data={alerts.data} emptyMessage="Sin alertas." />}
        </TabsContent>
        <TabsContent value="sessions" className="pt-4"><SessionsPanel /></TabsContent>
      </Tabs>
    </div>
  );
}
