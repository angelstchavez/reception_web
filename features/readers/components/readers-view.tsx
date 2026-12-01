"use client";

import { useMemo, useState } from "react";
import { Radio } from "lucide-react";

import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { DataTablePagination } from "@/components/data/data-table-pagination";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUrlState } from "@/hooks/use-url-state";
import type { ReaderRead } from "@/types";

import { useReaders } from "../hooks/use-readers";
import { useToggleReader } from "../hooks/use-toggle-reader";
import { ReaderFormSheet } from "./reader-form-sheet";
import { buildReaderColumns, ReadersTable } from "./readers-table";
import { ReadersToolbar } from "./readers-toolbar";

const PAGE_SIZES = [25, 50, 100, 200] as const;
function parsePage(v: string | undefined) { const n = Number(v); return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1; }
function parseSize(v: string | undefined) { const n = Number(v); return (PAGE_SIZES as readonly number[]).includes(n) ? n : 25; }

export function ReadersView() {
  const [urlState, setUrlState] = useUrlState();
  const page = parsePage(urlState.page);
  const size = parseSize(urlState.size);
  const isActive = urlState.active === "active" ? true : urlState.active === "inactive" ? false : undefined;

  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, 300);
  const [operation, setOperation] = useState("all");
  const [status, setStatus] = useState("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<ReaderRead | null>(null);
  const [confirm, setConfirm] = useState<ReaderRead | null>(null);
  const toggle = useToggleReader();

  const { data, error, isLoading, mutate } = useReaders({
    is_active: isActive,
    limit: size,
    offset: (page - 1) * size,
  });

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((r) => {
      if (operation !== "all" && r.operation_type !== operation) return false;
      if (status !== "all" && r.status !== status) return false;
      if (!q) return true;
      return `${r.identifier} ${r.location}`.toLowerCase().includes(q);
    });
  }, [data, debounced, operation, status]);

  const columns = useMemo(
    () =>
      buildReaderColumns({
        onEdit: (r) => {
          setEditing(r);
          setSheetOpen(true);
        },
        onToggle: setConfirm,
      }),
    [],
  );
  const hasNext = (data?.length ?? 0) === size;

  return (
    <div className="space-y-4">
      <PageHeader title="Lectores" description="Administra lectores NFC y su estado operativo." />
      <ReadersToolbar
        search={search}
        onSearchChange={setSearch}
        isActive={urlState.active === "active" ? "active" : urlState.active === "inactive" ? "inactive" : "all"}
        onIsActiveChange={(v) => setUrlState({ active: v === "all" ? undefined : v, page: 1 })}
        operation={operation}
        onOperationChange={setOperation}
        status={status}
        onStatusChange={setStatus}
        onCreate={() => {
          setEditing(null);
          setSheetOpen(true);
        }}
      />

      {isLoading && !data ? <TableSkeleton rows={8} columns={10} /> : error ? <ErrorState error={error} onRetry={() => mutate()} /> : filtered.length === 0 ? (
        <EmptyState icon={<Radio className="size-6 text-muted-foreground" />} title="Sin lectores" description="No hay lectores para los filtros actuales." />
      ) : (
        <>
          <ReadersTable data={filtered} columns={columns} />
          <DataTablePagination page={page} pageSize={size} hasNext={hasNext} onPageChange={(p) => setUrlState({ page: p })} onPageSizeChange={(s) => setUrlState({ size: s, page: 1 })} />
        </>
      )}

      <ReaderFormSheet open={sheetOpen} onOpenChange={setSheetOpen} reader={editing} />
      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm?.is_active ? "Desactivar lector" : "Activar lector"}
        description={confirm?.is_active ? "Los puntos de acceso que lo usan pueden quedar sin un lector válido." : "El lector volverá a estar disponible."}
        confirmLabel={confirm?.is_active ? "Desactivar" : "Activar"}
        destructive={confirm?.is_active}
        onConfirm={async () => { if (confirm) await toggle.trigger({ id: confirm.id, active: !confirm.is_active }); }}
      />
    </div>
  );
}