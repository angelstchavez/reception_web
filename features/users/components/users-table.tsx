"use client";

import Link from "next/link";

import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { formatDay } from "@/lib/format/date";
import type { UserRead } from "@/types";

import { RoleBadge } from "./role-badge";
import { UserStatusBadge } from "./user-status-badge";
import { Button } from "@/components/ui/button";

function initials(name: string | null | undefined, email: string): string {
  const source = (name ?? "").trim() || email;
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");
}

export function buildUserColumns(onCredential?: (user: UserRead) => void): DataTableColumns<UserRead> {
  return [
    {
      id: "user",
      header: "Usuario",
      cell: ({ row }) => {
        const u = row.original;

        return (
          <div className="flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
              {initials(u.full_name, u.email)}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {u.full_name ?? "—"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {u.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: "institutional_id",
      header: "ID institucional",
      cell: ({ row }) => row.original.institutional_id ?? "—",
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
      header: "Creado",
      cell: ({ row }) => formatDay(row.original.created_at),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline">
            <Link href={`/events?user=${row.original.id}`}>Ver eventos</Link>
          </Button>
          {onCredential ? (
            <Button size="sm" variant="outline" onClick={() => onCredential(row.original)}>
              Credencial
            </Button>
          ) : null}
        </div>
      ),
    },
  ];
}

export function UsersTable({
  data,
  onCredential,
}: {
  data: UserRead[];
  onCredential?: (user: UserRead) => void;
}) {
  return (
    <DataTable
      columns={buildUserColumns(onCredential)}
      data={data}
      emptyMessage="No hay usuarios para los filtros actuales."
    />
  );
}
