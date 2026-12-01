"use client";

import { ActiveBadge } from "@/components/data/active-badge";
import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format/date";
import { READER_OPERATION_LABEL, READER_STATUS_LABEL } from "@/lib/format/enums";
import type { ReaderRead } from "@/types";

export function buildReaderColumns({
  onEdit,
  onToggle,
}: {
  onEdit: (reader: ReaderRead) => void;
  onToggle: (reader: ReaderRead) => void;
}): DataTableColumns<ReaderRead> {
  return [
    { id: "identifier", header: "Identificador", cell: ({ row }) => <span className="font-medium">{row.original.identifier}</span> },
    { id: "device", header: "Dispositivo", cell: ({ row }) => `${row.original.device_type} · ${row.original.manufacturer} ${row.original.model}` },
    { id: "location", header: "Ubicación", cell: ({ row }) => row.original.location },
    { id: "operation", header: "Operación", cell: ({ row }) => READER_OPERATION_LABEL[row.original.operation_type] },
    { id: "status", header: "Estado operativo", cell: ({ row }) => READER_STATUS_LABEL[row.original.status] },
    { id: "logical", header: "Dir. lógica", cell: ({ row }) => row.original.logical_address },
    { id: "physical", header: "Dir. física", cell: ({ row }) => row.original.physical_address ?? "—" },
    { id: "active", header: "Activo", cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} /> },
    { id: "updated", header: "Actualizado", cell: ({ row }) => formatDateTime(row.original.updated_at) },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => onEdit(row.original)}>Editar</Button>
          <Button size="sm" variant={row.original.is_active ? "destructive" : "secondary"} onClick={() => onToggle(row.original)}>
            {row.original.is_active ? "Desactivar" : "Activar"}
          </Button>
        </div>
      ),
    },
  ];
}

export function ReadersTable({
  data,
  onEdit,
  onToggle,
}: {
  data: ReaderRead[];
  onEdit: (reader: ReaderRead) => void;
  onToggle: (reader: ReaderRead) => void;
}) {
  return (
    <DataTable
      columns={buildReaderColumns({ onEdit, onToggle })}
      data={data}
      emptyMessage="No hay lectores para los filtros actuales."
    />
  );
}