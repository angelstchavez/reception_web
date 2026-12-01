"use client";

import { useMemo, useState } from "react";

import { DataTablePagination } from "@/components/data/data-table-pagination";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUrlState } from "@/hooks/use-url-state";

import { useVehicleEvents } from "../hooks/use-vehicle-events";
import { AnprScanPanel } from "./anpr-scan-panel";
import { ManualCheckPanel } from "./manual-check-panel";
import { VehicleEventsTable } from "./vehicle-events-table";
import { VehicleEventsToolbar } from "./vehicle-events-toolbar";

const PAGE_SIZES = [25, 50, 100, 200] as const;
function parsePage(v: string | undefined) { const n = Number(v); return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1; }
function parseSize(v: string | undefined) { const n = Number(v); return (PAGE_SIZES as readonly number[]).includes(n) ? n : 25; }

export function VehicleAccessView() {
  const [urlState, setUrlState] = useUrlState();
  const page = parsePage(urlState.page);
  const size = parseSize(urlState.size);
  const userId = urlState.user || undefined;

  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, 300);
  const [result, setResult] = useState<"all" | "granted" | "denied">("all");
  const [method, setMethod] = useState<"all" | "credential_and_plate" | "anpr" | "manual_visual_check">("all");

  const { data, error, isLoading, mutate } = useVehicleEvents({ user_id: userId, limit: size, offset: (page - 1) * size });
  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return (data ?? []).filter((e) => {
      if (result !== "all" && e.result !== result) return false;
      if (method !== "all" && e.identification_method !== method) return false;
      if (!q) return true;
      return (e.plate ?? "").toLowerCase().includes(q);
    });
  }, [data, debounced, result, method]);
  const hasNext = (data?.length ?? 0) === size;

  return (
    <div className="space-y-4">
      <PageHeader title="Acceso vehicular" description="Consulta eventos y registra accesos por ANPR o verificación manual." />
      <Tabs defaultValue="events">
        <TabsList>
          <TabsTrigger value="events">Eventos</TabsTrigger>
          <TabsTrigger value="anpr">Lectura de placa</TabsTrigger>
          <TabsTrigger value="manual">Verificación manual</TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-4 pt-4">
          <VehicleEventsToolbar search={search} onSearchChange={setSearch} result={result} onResultChange={setResult} method={method} onMethodChange={setMethod} />
          {isLoading && !data ? <TableSkeleton rows={8} columns={7} /> : error ? <ErrorState error={error} onRetry={() => mutate()} /> : (
            <>
              <VehicleEventsTable data={filtered} />
              <DataTablePagination page={page} pageSize={size} hasNext={hasNext} onPageChange={(p) => setUrlState({ page: p })} onPageSizeChange={(s) => setUrlState({ size: s, page: 1 })} />
            </>
          )}
        </TabsContent>

        <TabsContent value="anpr" className="pt-4"><AnprScanPanel /></TabsContent>
        <TabsContent value="manual" className="pt-4"><ManualCheckPanel /></TabsContent>
      </Tabs>
    </div>
  );
}
