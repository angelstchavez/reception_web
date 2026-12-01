"use client";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { formatDay } from "@/lib/format/date";
import type { UserRead } from "@/types";
import { RoleBadge } from "@/features/users/components/role-badge";
import { UserStatusBadge } from "@/features/users/components/user-status-badge";

const columns: DataTableColumns<UserRead> = [
  {
    id: "professor",
    header: "Profesor",
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate font-medium">{row.original.full_name ?? "—"}</p>
        <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
      </div>
    ),
  },
  { id: "role", header: "Rol", cell: ({ row }) => <RoleBadge role={row.original.role} /> },
  { id: "status", header: "Estado", cell: ({ row }) => <UserStatusBadge user={row.original} /> },
  { id: "created_at", header: "Registrado", cell: ({ row }) => formatDay(row.original.created_at) },
];

export function ProfessorsTable({ data }: { data: UserRead[] }) {
  return <DataTable columns={columns} data={data} emptyMessage="Todavía no hay profesores registrados." />;
}
