"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ClipboardCheck } from "lucide-react";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format/date";
import { CLASS_ATTENDANCE_EVENT_LABEL } from "@/lib/format/enums";
import type { AttendanceAlertRead, ClassAttendanceEventRead } from "@/types";

import { useAttendanceAlerts, useClassAttendance, useCloseSession } from "../hooks/use-attendance";

export function AttendanceView() {
  const [sessionId, setSessionId] = useState("");
  const events = useClassAttendance({ limit: 100, offset: 0 });
  const alerts = useAttendanceAlerts({ limit: 100, offset: 0 });
  const close = useCloseSession();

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

  async function onClose() {
    if (!sessionId.trim()) return;
    try {
      await close.trigger(sessionId.trim());
      toast.add({ title: "Sesión cerrada", type: "success" });
      setSessionId("");
    } catch (err) {
      toast.add({ title: "No se pudo cerrar la sesión", description: getErrorMessage(err), type: "error" });
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Asistencia" description="Consulta eventos de asistencia y alertas. Cierra sesiones con el ID de sesión." />
      <div className="flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1">
          <label htmlFor="session-close" className="text-sm font-medium">Cerrar sesión por ID</label>
          <Input id="session-close" value={sessionId} onChange={(e) => setSessionId(e.target.value)} placeholder="UUID de sesión" />
        </div>
        <Button onClick={onClose} disabled={close.isMutating || !sessionId.trim()}>{close.isMutating ? "Cerrando..." : "Cerrar sesión"}</Button>
      </div>

      <Tabs defaultValue="events">
        <TabsList><TabsTrigger value="events">Eventos</TabsTrigger><TabsTrigger value="alerts">Alertas</TabsTrigger></TabsList>
        <TabsContent value="events" className="pt-4">
          {events.isLoading && !events.data ? <TableSkeleton rows={8} columns={6} /> : events.error ? <ErrorState error={events.error} onRetry={() => events.mutate()} /> : !events.data?.length ? <EmptyState icon={<ClipboardCheck className="size-6 text-muted-foreground" />} title="Sin eventos" description="No hay eventos de asistencia." /> : <DataTable columns={eventCols} data={events.data} emptyMessage="Sin eventos." />}
        </TabsContent>
        <TabsContent value="alerts" className="pt-4">
          {alerts.isLoading && !alerts.data ? <TableSkeleton rows={8} columns={4} /> : alerts.error ? <ErrorState error={alerts.error} onRetry={() => alerts.mutate()} /> : !alerts.data?.length ? <EmptyState icon={<AlertTriangle className="size-6 text-muted-foreground" />} title="Sin alertas" description="No hay alertas de asistencia." /> : <DataTable columns={alertCols} data={alerts.data} emptyMessage="Sin alertas." />}
        </TabsContent>
      </Tabs>
    </div>
  );
}
