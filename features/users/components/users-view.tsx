"use client";

import { useMemo, useState } from "react";

import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { DataTablePagination } from "@/components/data/data-table-pagination";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { UsersRound } from "lucide-react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUrlState } from "@/hooks/use-url-state";
import { CredentialDialog } from "@/features/credentials/components/credential-dialog";
import type { Role, UserRead } from "@/types";

import { useUsers } from "../hooks/use-users";
import { CreateUserSheet } from "./create-user-sheet";
import { UsersTable } from "./users-table";
import { UsersToolbar } from "./users-toolbar";

const PAGE_SIZES = [25, 50, 100, 200] as const;

function parsePage(v: string | undefined, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback;
}

function parseSize(v: string | undefined): number {
  const n = Number(v);
  return (PAGE_SIZES as readonly number[]).includes(n) ? n : PAGE_SIZES[0];
}

export function UsersView() {
  const [urlState, setUrlState] = useUrlState();

  const page = parsePage(urlState.page, 1);
  const size = parseSize(urlState.size);
  const role = (urlState.role as Role | undefined) || undefined;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [credentialUser, setCredentialUser] = useState<UserRead | null>(null);

  const { data, error, isLoading, mutate } = useUsers({
    role,
    limit: size,
    offset: (page - 1) * size,
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (u) =>
        (u.full_name ?? "").toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.institutional_id ?? "").toLowerCase().includes(q),
    );
  }, [data, debouncedSearch]);

  const hasNext = (data?.length ?? 0) === size;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Usuarios"
        description="Registro y directorio de cuentas con acceso al panel."
      />

      <UsersToolbar
        roleFilter={role ?? "all"}
        onRoleFilterChange={(r) =>
          setUrlState({ role: r === "all" ? undefined : r, page: 1 })
        }
        search={search}
        onSearchChange={setSearch}
        onCreate={() => setSheetOpen(true)}
      />

      {isLoading && !data ? (
        <TableSkeleton rows={8} columns={6} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => mutate()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<UsersRound className="size-6 text-muted-foreground" />}
          title={
            debouncedSearch
              ? "Sin coincidencias en esta página"
              : "Aún no hay usuarios"
          }
          description={
            debouncedSearch
              ? "La búsqueda es local sobre la página cargada. Prueba con otra página o limpia el filtro."
              : "Crea el primer usuario con el botón de arriba."
          }
        />
      ) : (
        <>
          <UsersTable data={filtered} onCredential={setCredentialUser} />
          <DataTablePagination
            page={page}
            pageSize={size}
            hasNext={hasNext}
            onPageChange={(p) => setUrlState({ page: p })}
            onPageSizeChange={(s) => setUrlState({ size: s, page: 1 })}
          />
        </>
      )}

      <CreateUserSheet open={sheetOpen} onOpenChange={setSheetOpen} />
      <CredentialDialog
        user={credentialUser}
        onOpenChange={(open) => !open && setCredentialUser(null)}
      />
    </div>
  );
}
