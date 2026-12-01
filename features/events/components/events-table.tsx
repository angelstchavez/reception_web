"use client";

import { useMemo } from "react";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { formatDateTime } from "@/lib/format/date";
import type { AccessEventRead, AccessPointRead, UserRead } from "@/types";

import { describeReason } from "../lib/event-labels";
import { EventTypeBadge } from "./event-type-badge";

type Directory = {
  users: Map<string, UserRead>;
  accessPoints: Map<string, AccessPointRead>;
};

function shortId(id: string): string {
  return id.slice(0, 8);
}

function personLabel(evt: AccessEventRead, directory?: Directory): string {
  if (!evt.user_id) return "Credencial desconocida";
  const user = directory?.users.get(evt.user_id);
  if (!user) return shortId(evt.user_id);
  return user.full_name?.trim() || user.email;
}

function institutionalId(
  evt: AccessEventRead,
  directory?: Directory,
): string | null {
  if (!evt.user_id) return null;
  return directory?.users.get(evt.user_id)?.institutional_id ?? null;
}

function accessPointLabel(evt: AccessEventRead, directory?: Directory): string {
  if (!evt.access_point_id) return "Sin punto asignado";
  const ap = directory?.accessPoints.get(evt.access_point_id);
  return ap?.name ?? shortId(evt.access_point_id);
}

function recordedByLabel(evt: AccessEventRead, directory?: Directory): string {
  const user = directory?.users.get(evt.recorded_by_user_id);
  if (!user) return shortId(evt.recorded_by_user_id);
  return user.full_name?.trim() || user.email;
}

export function buildEventColumns(
  directory?: Directory,
): DataTableColumns<AccessEventRead> {
  return [
    {
      id: "recorded_at",
      header: "Fecha y hora",
      cell: ({ row }) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatDateTime(row.original.recorded_at)}
        </span>
      ),
    },
    {
      id: "person",
      header: "Persona",
      cell: ({ row }) => {
        const evt = row.original;
        const name = personLabel(evt, directory);
        const iid = institutionalId(evt, directory);
        return (
          <div className="min-w-0">
            <p
              className={
                evt.user_id
                  ? "truncate text-sm font-medium"
                  : "truncate text-sm text-muted-foreground"
              }
            >
              {name}
            </p>
            {iid ? (
              <p className="truncate text-xs text-muted-foreground">{iid}</p>
            ) : null}
          </div>
        );
      },
    },
    {
      id: "event_type",
      header: "Evento",
      cell: ({ row }) => <EventTypeBadge type={row.original.event_type} />,
    },
    {
      id: "access_point",
      header: "Punto de acceso",
      cell: ({ row }) => accessPointLabel(row.original, directory),
    },
    {
      id: "reason",
      header: "Motivo",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {describeReason(row.original.reason) || "—"}
        </span>
      ),
    },
    {
      id: "recorded_by",
      header: "Registrado por",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {recordedByLabel(row.original, directory)}
        </span>
      ),
    },
  ];
}

export function EventsTable({
  data,
  directory,
  onRowClick,
}: {
  data: AccessEventRead[];
  directory?: Directory;
  onRowClick?: (evt: AccessEventRead) => void;
}) {
  const columns = useMemo(() => buildEventColumns(directory), [directory]);

  return (
    <DataTable
      columns={columns}
      data={data}
      onRowClick={onRowClick}
      emptyMessage="No hay eventos para los filtros actuales."
    />
  );
}
