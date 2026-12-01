"use client";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { formatDateTime } from "@/lib/format/date";
import type { VehicleAccessEventRead } from "@/types";

import { directionLabel, VEHICLE_METHOD_LABEL } from "../lib/labels";
import { VehicleResultBadge } from "./vehicle-result-badge";

const columns: DataTableColumns<VehicleAccessEventRead> = [
  { id: "date", header: "Fecha", cell: ({ row }) => formatDateTime(row.original.occurred_at) },
  { id: "plate", header: "Placa", cell: ({ row }) => <span className="font-mono">{row.original.plate ?? "—"}</span> },
  { id: "direction", header: "Dirección", cell: ({ row }) => directionLabel(row.original.direction) },
  { id: "result", header: "Resultado", cell: ({ row }) => <VehicleResultBadge result={row.original.result} /> },
  { id: "method", header: "Método", cell: ({ row }) => VEHICLE_METHOD_LABEL[row.original.identification_method] },
  { id: "reason", header: "Motivo", cell: ({ row }) => row.original.reason ?? "—" },
  { id: "point", header: "Punto", cell: ({ row }) => row.original.access_point_id?.slice(0, 8) ?? "—" },
];

export function VehicleEventsTable({ data }: { data: VehicleAccessEventRead[] }) {
  return <DataTable columns={columns} data={data} emptyMessage="No hay eventos vehiculares." />;
}
