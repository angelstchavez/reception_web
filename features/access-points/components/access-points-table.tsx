"use client";

import { ActiveBadge } from "@/components/data/active-badge";
import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format/date";
import { ACCESS_POINT_TYPE_LABEL } from "@/lib/format/enums";
import type { AccessPointRead, ReaderRead } from "@/types";

export function buildAccessPointColumns({
  readersById,
  onEdit,
  onToggle,
}: {
  readersById: Map<string, ReaderRead>;
  onEdit: (ap: AccessPointRead) => void;
  onToggle: (ap: AccessPointRead) => void;
}): DataTableColumns<AccessPointRead> {
  const readerLabel = (id: string | null) => {
    if (!id) return "—";
    const r = readersById.get(id);
    return r ? `${r.identifier} (${r.location})` : id.slice(0, 8);
  };

  return [
    { id: "name", header: "Nombre", cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { id: "location", header: "Ubicación", cell: ({ row }) => row.original.location },
    { id: "type", header: "Tipo", cell: ({ row }) => ACCESS_POINT_TYPE_LABEL[row.original.point_type] },
    { id: "entry", header: "Lector entrada", cell: ({ row }) => readerLabel(row.original.entry_reader_id) },
    { id: "exit", header: "Lector salida", cell: ({ row }) => readerLabel(row.original.exit_reader_id) },
    { id: "active", header: "Activo", cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} /> },
    { id: "created", header: "Creado", cell: ({ row }) => formatDateTime(row.original.created_at) },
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

export function AccessPointsTable(props: {
  data: AccessPointRead[];
  readersById: Map<string, ReaderRead>;
  onEdit: (ap: AccessPointRead) => void;
  onToggle: (ap: AccessPointRead) => void;
}) {
  return <DataTable columns={buildAccessPointColumns(props)} data={props.data} emptyMessage="No hay puntos de acceso para los filtros actuales." />;
}