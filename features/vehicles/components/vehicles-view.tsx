"use client";

import { useMemo, useState } from "react";
import { Car } from "lucide-react";

import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { DataTablePagination } from "@/components/data/data-table-pagination";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { useAuth } from "@/features/auth/auth-provider";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUrlState } from "@/hooks/use-url-state";
import type { VehicleRead } from "@/types";

import { useToggleVehicle } from "../hooks/use-toggle-vehicle";
import { useVehicles } from "../hooks/use-vehicles";
import { VehicleFormSheet } from "./vehicle-form-sheet";
import { VehiclesTable } from "./vehicles-table";
import { VehiclesToolbar } from "./vehicles-toolbar";

const PAGE_SIZES = [25, 50, 100, 200] as const;
function parsePage(v: string | undefined) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}
function parseSize(v: string | undefined) {
  const n = Number(v);
  return (PAGE_SIZES as readonly number[]).includes(n) ? n : 25;
}

export function VehiclesView() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [urlState, setUrlState] = useUrlState();
  const page = parsePage(urlState.page);
  const size = parseSize(urlState.size);
  const ownerFilter = urlState.owner || null;

  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, 300);
  const [type, setType] = useState<"all" | "automovil" | "motocicleta">("all");
  const [active, setActive] = useState<"all" | "active" | "inactive">("all");

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<VehicleRead | null>(null);
  const [confirm, setConfirm] = useState<VehicleRead | null>(null);
  const toggle = useToggleVehicle();

  const { data, error, isLoading, mutate } = useVehicles({
    owner_id: ownerFilter || undefined,
    limit: size,
    offset: (page - 1) * size,
  });

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((v) => {
      if (type !== "all" && v.vehicle_type !== type) return false;
      if (active === "active" && !v.is_active) return false;
      if (active === "inactive" && v.is_active) return false;
      if (!q) return true;
      return `${v.plate} ${v.brand} ${v.model} ${v.color}`.toLowerCase().includes(q);
    });
  }, [data, debounced, type, active]);

  const hasNext = (data?.length ?? 0) === size;

  return (
    <div className="space-y-4">
      <PageHeader title="Vehículos" description="Registro y consulta de vehículos autorizados." />
      <div className="rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
        Motocicletas requieren verificación manual en accesos vehiculares.
      </div>
      <VehiclesToolbar
        search={search}
        onSearchChange={setSearch}
        type={type}
        onTypeChange={setType}
        active={active}
        onActiveChange={setActive}
        onCreate={() => {
          setEditing(null);
          setSheetOpen(true);
        }}
        ownerFilter={ownerFilter}
        onClearOwner={() => setUrlState({ owner: undefined, page: 1 })}
      />

      {isLoading && !data ? (
        <TableSkeleton rows={8} columns={6} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => mutate()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Car className="size-6 text-muted-foreground" />}
          title="Sin vehículos"
          description="No hay vehículos para los filtros actuales."
        />
      ) : (
        <>
          <VehiclesTable
            data={filtered}
            isAdmin={isAdmin}
            onEdit={(v) => {
              setEditing(v);
              setSheetOpen(true);
            }}
            onToggle={setConfirm}
            onOpen={(v) => {
              setEditing(v);
              setSheetOpen(true);
            }}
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

      <VehicleFormSheet open={sheetOpen} onOpenChange={setSheetOpen} vehicle={editing} />
      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm?.is_active ? "Desactivar vehículo" : "Activar vehículo"}
        description={
          confirm?.is_active
            ? "Un vehículo inactivo será rechazado en puntos vehiculares (ANPR/verificación manual)."
            : "El vehículo volverá a estar disponible en accesos vehiculares."
        }
        confirmLabel={confirm?.is_active ? "Desactivar" : "Activar"}
        destructive={confirm?.is_active}
        onConfirm={async () => {
          if (confirm) await toggle.trigger({ id: confirm.id, active: !confirm.is_active });
        }}
      />
    </div>
  );
}
