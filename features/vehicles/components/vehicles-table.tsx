"use client";

import { useMemo } from "react";

import { ActiveBadge } from "@/components/data/active-badge";
import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format/date";
import type { VehicleRead } from "@/types";

import { VehicleTypeBadge } from "./vehicle-type-badge";

export function VehiclesTable({
  data,
  isAdmin,
  onEdit,
  onToggle,
  onOpen,
}: {
  data: VehicleRead[];
  isAdmin: boolean;
  onEdit: (v: VehicleRead) => void;
  onToggle: (v: VehicleRead) => void;
  onOpen: (v: VehicleRead) => void;
}) {
  const columns = useMemo<DataTableColumns<VehicleRead>>(
    () => [
      {
        id: "plate",
        header: "Placa",
        cell: ({ row }) => (
          <button
            type="button"
            className="font-mono font-medium tracking-wide underline-offset-4 hover:underline"
            onClick={() => onOpen(row.original)}
          >
            {row.original.plate}
          </button>
        ),
      },
      { id: "type", header: "Tipo", cell: ({ row }) => <VehicleTypeBadge type={row.original.vehicle_type} /> },
      {
        id: "info",
        header: "Vehículo",
        cell: ({ row }) => `${row.original.brand} ${row.original.model} · ${row.original.color}`,
      },
      { id: "owner", header: "Propietario", cell: ({ row }) => row.original.owner_id.slice(0, 8) },
      { id: "status", header: "Estado", cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} /> },
      { id: "created", header: "Registrado", cell: ({ row }) => formatDateTime(row.original.created_at) },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(row.original)}>
              Editar
            </Button>
            {isAdmin ? (
              <Button
                size="sm"
                variant={row.original.is_active ? "destructive" : "secondary"}
                onClick={() => onToggle(row.original)}
              >
                {row.original.is_active ? "Desactivar" : "Activar"}
              </Button>
            ) : null}
          </div>
        ),
      },
    ],
    [isAdmin, onEdit, onOpen, onToggle],
  );

  return <DataTable columns={columns} data={data} emptyMessage="No hay vehículos para los filtros actuales." />;
}

