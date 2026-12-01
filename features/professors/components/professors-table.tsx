"use client";

import { Eye } from "lucide-react";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { formatDay } from "@/lib/format/date";
import type { UserRead } from "@/types";
import { RoleBadge } from "@/features/users/components/role-badge";
import { UserStatusBadge } from "@/features/users/components/user-status-badge";

type ProfessorsTableProps = {
  data: UserRead[];
  onView: (professor: UserRead) => void;
};

export function ProfessorsTable({ data, onView }: ProfessorsTableProps) {
  const columns: DataTableColumns<UserRead> = [
    {
      id: "professor",
      header: "Profesor",
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate font-medium">
            {row.original.full_name ?? "—"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {row.original.email}
          </p>
        </div>
      ),
    },
    {
      id: "role",
      header: "Rol",
      cell: ({ row }) => <RoleBadge role={row.original.role} />,
    },
    {
      id: "status",
      header: "Estado",
      cell: ({ row }) => <UserStatusBadge user={row.original} />,
    },
    {
      id: "created_at",
      header: "Registrado",
      cell: ({ row }) => formatDay(row.original.created_at),
    },
    {
      id: "actions",
      header: "Acciones",
      cell: ({ row }) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onView(row.original)}
        >
          <Eye className="mr-2 size-4" />
          Ver detalle
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      emptyMessage="Todavía no hay profesores registrados."
    />
  );
}