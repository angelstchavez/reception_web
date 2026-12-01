"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";

import { DataTablePagination } from "@/components/data/data-table-pagination";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/features/auth/auth-provider";
import { useUrlState } from "@/hooks/use-url-state";

import { CreateVisitorForm } from "./create-visitor-form";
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

export function VisitorsView() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [urlState, setUrlState] = useUrlState();
  const [tab, setTab] = useState<string>("create");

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
        description="Crea accesos temporales para visitantes y consulta su vigencia."
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="create">Crear visitante</TabsTrigger>
          {isAdmin ? <TabsTrigger value="list">Visitantes</TabsTrigger> : null}
        </TabsList>

        <TabsContent value="create" className="pt-4">
          <div className="max-w-2xl rounded-lg border bg-card p-4 md:p-6">
            <CreateVisitorForm />
          </div>
        </TabsContent>

        {isAdmin ? (
          <TabsContent value="list" className="space-y-4 pt-4">
            {isLoading && !data ? (
              <TableSkeleton rows={8} columns={5} />
            ) : error ? (
              <ErrorState error={error} onRetry={() => mutate()} />
            ) : rows.length === 0 ? (
              <EmptyState
                icon={<UserPlus className="size-6 text-muted-foreground" />}
                title="Aún no hay visitantes"
                description="Los visitantes creados aparecerán aquí."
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
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  );
}