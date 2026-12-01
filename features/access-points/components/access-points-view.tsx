"use client";

import { useMemo, useState } from "react";
import { DoorOpen } from "lucide-react";
import useSWR from "swr";

import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { DataTablePagination } from "@/components/data/data-table-pagination";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { readersService } from "@/features/readers/services/readers.service";
import { useUrlState } from "@/hooks/use-url-state";
import type { AccessPointRead } from "@/types";

import { useAccessPoints } from "../hooks/use-access-points";
import { useToggleAccessPoint } from "../hooks/use-toggle-access-point";
import { AccessPointFormSheet } from "./access-point-form-sheet";
import {
  AccessPointsTable,
  buildAccessPointColumns,
} from "./access-points-table";
import { AccessPointsToolbar } from "./access-points-toolbar";

const PAGE_SIZES = [25, 50, 100, 200] as const;
function parsePage(v: string | undefined) { const n = Number(v); return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1; }
function parseSize(v: string | undefined) { const n = Number(v); return (PAGE_SIZES as readonly number[]).includes(n) ? n : 25; }

export function AccessPointsView() {
  const [urlState, setUrlState] = useUrlState();
  const page = parsePage(urlState.page);
  const size = parseSize(urlState.size);
  const isActive = urlState.active === "active" ? true : urlState.active === "inactive" ? false : undefined;
  const [type, setType] = useState<"all" | "peatonal" | "vehicular">("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<AccessPointRead | null>(null);
  const [confirm, setConfirm] = useState<AccessPointRead | null>(null);
  const toggle = useToggleAccessPoint();

  const { data, error, isLoading, mutate } = useAccessPoints({
    is_active: isActive,
    limit: size,
    offset: (page - 1) * size,
  });
  const readers = useSWR("readers/directory", () => readersService.list({ limit: 200, offset: 0 }), { revalidateOnFocus: false });
  const readersById = useMemo(() => new Map((readers.data ?? []).map((r) => [r.id, r])), [readers.data]);

  const filtered = useMemo(() => (data ?? []).filter((ap) => type === "all" || ap.point_type === type), [data, type]);
  const columns = useMemo(
    () =>
      buildAccessPointColumns({
        readersById,
        onEdit: (ap) => {
          setEditing(ap);
          setSheetOpen(true);
        },
        onToggle: setConfirm,
      }),
    [readersById],
  );
  const hasNext = (data?.length ?? 0) === size;

  return (
    <div className="space-y-4">
      <PageHeader title="Puntos de acceso" description="Administra puntos de acceso peatonales y vehiculares." />
      <AccessPointsToolbar
        isActive={urlState.active === "active" ? "active" : urlState.active === "inactive" ? "inactive" : "all"}
        onIsActiveChange={(v) => setUrlState({ active: v === "all" ? undefined : v, page: 1 })}
        pointType={type}
        onPointTypeChange={setType}
        onCreate={() => {
          setEditing(null);
          setSheetOpen(true);
        }}
      />

      {isLoading && !data ? <TableSkeleton rows={8} columns={8} /> : error ? <ErrorState error={error} onRetry={() => mutate()} /> : filtered.length === 0 ? (
        <EmptyState icon={<DoorOpen className="size-6 text-muted-foreground" />} title="Sin puntos de acceso" description="No hay puntos de acceso para los filtros actuales." />
      ) : (
        <>
          <AccessPointsTable data={filtered} columns={columns} />
          <DataTablePagination page={page} pageSize={size} hasNext={hasNext} onPageChange={(p) => setUrlState({ page: p })} onPageSizeChange={(s) => setUrlState({ size: s, page: 1 })} />
        </>
      )}

      <AccessPointFormSheet open={sheetOpen} onOpenChange={setSheetOpen} accessPoint={editing} />
      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm?.is_active ? "Desactivar punto de acceso" : "Activar punto de acceso"}
        description={confirm?.is_active ? "Un punto inactivo puede rechazar escaneos en operación." : "El punto volverá a estar disponible."}
        confirmLabel={confirm?.is_active ? "Desactivar" : "Activar"}
        destructive={confirm?.is_active}
        onConfirm={async () => { if (confirm) await toggle.trigger({ id: confirm.id, active: !confirm.is_active }); }}
      />
    </div>
  );
}