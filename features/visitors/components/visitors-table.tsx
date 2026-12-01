"use client";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { formatDateTime } from "@/lib/format/date";
import type { UserRead } from "@/types";

import { UserStatusBadge } from "@/features/users/components/user-status-badge";

function expired(expiresAt?: string | null) {
  if (!expiresAt) return false;
  const t = new Date(expiresAt).getTime();
  return !Number.isNaN(t) && t < Date.now();
}

const columns: DataTableColumns<UserRead> = [
  {
    id: "name",
    header: "Nombre",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.full_name ?? "—"}</span>
    ),
  },
  { id: "email", header: "Correo", cell: ({ row }) => row.original.email },
  {
    id: "expires",
    header: "Vence",
    cell: ({ row }) => (
      <span
        className={
          expired(row.original.access_expires_at) ? "text-destructive" : undefined
        }
      >
        {row.original.access_expires_at
          ? formatDateTime(row.original.access_expires_at)
          : "—"}
      </span>
    ),
  },
  {
    id: "status",
    header: "Estado",
    cell: ({ row }) => <UserStatusBadge user={row.original} />,
  },
  {
    id: "created",
    header: "Creado",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.created_at ? formatDateTime(row.original.created_at) : "—"}
      </span>
    ),
  },
];

export function VisitorsTable({ data }: { data: UserRead[] }) {
  return (
    <DataTable
      data={data}
      columns={columns}
      emptyMessage="No hay visitantes para mostrar."
    />
  );
}
