"use client";

import { UserPlus } from "lucide-react";

import { DataTablePagination } from "@/components/data/data-table-pagination";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { useUrlState } from "@/hooks/use-url-state";

import { VisitorsTable } from "./visitors-table";
import { useVisitors } from "../hooks/use-visitors";

const PAGE_SIZES = [25, 50, 100, 200] as const;

function parsePage(v: string | undefined, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback;
}

function parseSize(v: string | undefined): number {
  const n = Number(v);
  return (PAGE_SIZES as readonly number[]).includes(n) ? n : PAGE_SIZES[0];
}

// El alta de visitantes es un flujo operativo del guardia y vive en la app móvil.
// Aquí el administrador solo consulta los visitantes y su vigencia.
export function VisitorsView() {
  const [urlState, setUrlState] = useUrlState();

  const page = parsePage(urlState.page, 1);
  const size = parseSize(urlState.size);
  const { data, error, isLoading, mutate } = useVisitors({
    limit: size,
    offset: (page - 1) * size,
  });

  const hasNext = (data?.length ?? 0) === size;
  const rows = data ?? [];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Visitantes"
        description="Consulta los accesos temporales de visitantes y su vigencia. El alta se hace en la app móvil."
      />

      {isLoading && !data ? (
        <TableSkeleton rows={8} columns={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => mutate()} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="size-6 text-muted-foreground" />}
          title="Aún no hay visitantes"
          description="Los visitantes registrados por los guardias aparecerán aquí."
        />
      ) : (
        <>
          <VisitorsTable data={rows} />
          <DataTablePagination
            page={page}
            pageSize={size}
            hasNext={hasNext}
            onPageChange={(p) => setUrlState({ page: p })}
            onPageSizeChange={(s) => setUrlState({ size: s, page: 1 })}
          />
        </>
      )}
    </div>
  );
}
