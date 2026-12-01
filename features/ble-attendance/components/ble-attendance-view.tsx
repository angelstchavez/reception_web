"use client";

import { useMemo, useState } from "react";
import { Bluetooth } from "lucide-react";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDateTime } from "@/lib/format/date";
import type { BleAttendanceListSummary } from "@/types";

import { useBleListDetail, useBleLists } from "../hooks/use-ble-attendance";

// Vista de solo lectura para el administrador: las listas BLE las crea y gestiona el profesor
// desde la app móvil (módulo heredado /ble-attendance, aún sin migrar al modelo formal).
export function BleAttendanceView() {
  const { data, error, isLoading, mutate } = useBleLists({ limit: 100, offset: 0 });
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = useBleListDetail(detailId);

  const columns = useMemo<DataTableColumns<BleAttendanceListSummary>>(
    () => [
      { id: "name", header: "Nombre", cell: ({ row }) => <button className="font-medium underline-offset-4 hover:underline" onClick={() => setDetailId(row.original.id)}>{row.original.name}</button> },
      { id: "subject", header: "Materia", cell: ({ row }) => row.original.subject_code ?? "—" },
      { id: "attended", header: "Asistentes", cell: ({ row }) => row.original.total_attended },
      { id: "created", header: "Creado", cell: ({ row }) => formatDateTime(row.original.created_at) },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <PageHeader title="Asistencia BLE" description="Consulta las listas de asistencia creadas por los profesores desde la app móvil." />

      {isLoading && !data ? <TableSkeleton rows={8} columns={4} /> : error ? <ErrorState error={error} onRetry={() => mutate()} /> : !data?.length ? <EmptyState icon={<Bluetooth className="size-6 text-muted-foreground" />} title="Sin listas BLE" description="Los profesores aún no han creado listas." /> : <DataTable columns={columns} data={data} emptyMessage="Sin listas." />}

      <Sheet open={Boolean(detailId)} onOpenChange={(o) => !o && setDetailId(null)}>
        <SheetContent className="w-full sm:max-w-xl">
          <SheetHeader><SheetTitle>Detalle de la lista</SheetTitle><SheetDescription>Estudiantes que registraron asistencia.</SheetDescription></SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {detail.isLoading ? <TableSkeleton rows={4} columns={2} /> : detail.error ? <ErrorState error={detail.error} onRetry={() => detail.mutate()} /> : detail.data ? (
              <>
                <div className="text-sm"><div className="font-medium">{detail.data.name}</div><div className="text-muted-foreground">Materia: {detail.data.subject_code ?? "—"}</div></div>
                <div className="space-y-2">{(detail.data.records ?? []).map((s) => <div key={s.student_id} className="rounded-md border px-3 py-2 text-sm">{s.full_name ?? s.student_id}</div>)}{!detail.data.records?.length ? <p className="text-sm text-muted-foreground">Sin registros.</p> : null}</div>
              </>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
