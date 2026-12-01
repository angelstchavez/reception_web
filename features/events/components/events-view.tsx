"use client";

import { useMemo, useState } from "react";
import { ListChecks } from "lucide-react";

import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { DataTablePagination } from "@/components/data/data-table-pagination";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { useAuth } from "@/features/auth/auth-provider";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUrlState } from "@/hooks/use-url-state";
import type { AccessEventRead, EventType } from "@/types";

import { useAccessEvents } from "../hooks/use-access-events";
import { useEventDirectory } from "../hooks/use-event-directory";
import { EventDetailSheet } from "./event-detail-sheet";
import { EventsTable } from "./events-table";
import { EventsToolbar } from "./events-toolbar";

const PAGE_SIZES = [25, 50, 100, 200] as const;
const VALID_TYPES: EventType[] = [
  "entry",
  "exit",
  "invalid_credential",
  "credential_blocked",
  "access_denied",
];

function parsePage(v: string | undefined): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}
function parseSize(v: string | undefined): number {
  const n = Number(v);
  return (PAGE_SIZES as readonly number[]).includes(n) ? n : PAGE_SIZES[0];
}
function parseType(v: string | undefined): EventType | undefined {
  if (!v) return undefined;
  // Acepta "denied" como alias histórico de "access_denied" (plan §6.1).
  if (v === "denied") return "access_denied";
  return VALID_TYPES.includes(v as EventType) ? (v as EventType) : undefined;
}

export function EventsView() {
  const [urlState, setUrlState] = useUrlState();
  const { user } = useAuth();

  const page = parsePage(urlState.page);
  const size = parseSize(urlState.size);
  const type = parseType(urlState.type);
  const userId = urlState.user || undefined;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [detailEvent, setDetailEvent] = useState<AccessEventRead | null>(null);

  const { data, error, isLoading, mutate } = useAccessEvents({
    limit: size,
    offset: (page - 1) * size,
    user_id: userId,
  });

  const { data: directory } = useEventDirectory({
    enabled: user?.role === "admin",
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((evt) => {
      if (type && evt.event_type !== type) return false;
      const q = debouncedSearch.trim().toLowerCase();
      if (!q) return true;
      const person = evt.user_id
        ? directory?.users.get(evt.user_id)
        : undefined;
      return (
        (person?.full_name ?? "").toLowerCase().includes(q) ||
        (person?.email ?? "").toLowerCase().includes(q) ||
        (person?.institutional_id ?? "").toLowerCase().includes(q) ||
        evt.event_type.toLowerCase().includes(q)
      );
    });
  }, [data, type, debouncedSearch, directory]);

  const hasNext = (data?.length ?? 0) === size;

  const userChipLabel = userId
    ? (directory?.users.get(userId)?.full_name ?? userId.slice(0, 8))
    : undefined;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Eventos de acceso"
        description="Historial de entradas, salidas y rechazos registrados por los puntos de acceso."
      />

      <EventsToolbar
        typeFilter={type ?? "all"}
        onTypeFilterChange={(v) =>
          setUrlState({ type: v === "all" ? undefined : v, page: 1 })
        }
        search={search}
        onSearchChange={setSearch}
        userChipLabel={userChipLabel}
        onClearUser={() => setUrlState({ user: undefined, page: 1 })}
        resultsCount={
          data ? { shown: filtered.length, total: data.length } : undefined
        }
      />

      {isLoading && !data ? (
        <TableSkeleton rows={12} columns={6} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => mutate()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="size-6 text-muted-foreground" />}
          title={
            type || debouncedSearch
              ? "Sin coincidencias en esta página"
              : "Aún no hay eventos"
          }
          description={
            type || debouncedSearch
              ? "El filtro es local. Prueba otra página o ajusta los filtros."
              : "Los eventos aparecerán aquí a medida que se registren accesos."
          }
        />
      ) : (
        <>
          <EventsTable
            data={filtered}
            directory={directory}
            onRowClick={setDetailEvent}
          />
          <DataTablePagination
            page={page}
            pageSize={size}
            hasNext={hasNext}
            onPageChange={(p) => setUrlState({ page: p })}
            onPageSizeChange={(s) => setUrlState({ size: s, page: 1 })}
          />
        </>
      )}

      <EventDetailSheet
        event={detailEvent}
        directory={directory}
        onOpenChange={(open) => !open && setDetailEvent(null)}
      />
    </div>
  );
}
