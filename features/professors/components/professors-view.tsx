"use client";

import { useMemo, useState } from "react";
import { GraduationCap, Search } from "lucide-react";

import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";

import { useUsers } from "@/features/users/hooks/use-users";
import type { UserRead } from "@/types";

import { ProfessorsTable } from "./professors-table";
import { ProfessorRegistrationForm } from "./professor-registration-form";
import { ProfessorDetailSheet } from "./professor-detail-sheet";

export function ProfessorsView() {
  const [search, setSearch] = useState("");
  const [selectedProfessorId, setSelectedProfessorId] = useState<string | null>(
    null,
  );

  const { data, error, isLoading, mutate } = useUsers({
    role: "professor",
    limit: 200,
    offset: 0,
  });

  const professors = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return data ?? [];

    return (data ?? []).filter((user) =>
      `${user.full_name ?? ""} ${user.email}`.toLowerCase().includes(query),
    );
  }, [data, search]);

  function handleViewProfessor(professor: UserRead) {
    setSelectedProfessorId(professor.id);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profesores"
        description="Registra profesores a partir de su horario académico y consulta las cuentas creadas."
      />

      <ProfessorRegistrationForm onRegistered={() => mutate()} />

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Profesores registrados</h2>
            <p className="text-sm text-muted-foreground">
              {data?.length ?? 0} cuentas en el directorio cargado.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar profesor…"
              className="pl-8"
              aria-label="Buscar profesores"
            />
          </div>
        </div>

        {isLoading && !data ? (
          <TableSkeleton rows={6} columns={5} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => mutate()} />
        ) : professors.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="size-6 text-muted-foreground" />}
            title={
              search
                ? "No hay coincidencias"
                : "Aún no hay profesores registrados"
            }
            description={
              search
                ? "Prueba con otro nombre o correo."
                : "Los profesores registrados desde el formulario aparecerán aquí."
            }
          />
        ) : (
          <ProfessorsTable data={professors} onView={handleViewProfessor} />
        )}
      </section>

      <ProfessorDetailSheet
        professorId={selectedProfessorId}
        open={selectedProfessorId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedProfessorId(null);
        }}
      />
    </div>
  );
}
