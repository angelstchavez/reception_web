"use client";

import { useMemo, useState } from "react";
import { UsersRound } from "lucide-react";
import { useForm } from "react-hook-form";

import { ActiveBadge } from "@/components/data/active-badge";
import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ApiError, getErrorMessage, toFieldErrors } from "@/lib/api/errors";
import type { GroupRead } from "@/types";

import { useGroups, useSaveGroup, useToggleGroup } from "../hooks/use-groups";

type FormValues = { academic_term_id: string; subject_id: string; teacher_id: string; section_label: string };

export function GroupsView() {
  const { data, error, isLoading, mutate } = useGroups({ limit: 200, offset: 0 });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<GroupRead | null>(null);
  const [confirm, setConfirm] = useState<GroupRead | null>(null);
  const save = useSaveGroup(editing?.id);
  const toggle = useToggleGroup();
  const form = useForm<FormValues>({ defaultValues: { academic_term_id: "", subject_id: "", teacher_id: "", section_label: "" } });

  const columns = useMemo<DataTableColumns<GroupRead>>(
    () => [
      { id: "section", header: "Sección", cell: ({ row }) => <span className="font-medium">{row.original.section_label}</span> },
      { id: "subject", header: "Materia", cell: ({ row }) => row.original.subject_id.slice(0, 8) },
      { id: "teacher", header: "Docente", cell: ({ row }) => row.original.teacher_id.slice(0, 8) },
      { id: "term", header: "Periodo", cell: ({ row }) => row.original.academic_term_id.slice(0, 8) },
      { id: "active", header: "Activo", cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} /> },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditing(row.original);
                form.reset({
                  academic_term_id: row.original.academic_term_id,
                  subject_id: row.original.subject_id,
                  teacher_id: row.original.teacher_id,
                  section_label: row.original.section_label,
                });
                setOpen(true);
              }}
            >
              Editar
            </Button>
            <Button
              size="sm"
              variant={row.original.is_active ? "destructive" : "secondary"}
              onClick={() => setConfirm(row.original)}
            >
              {row.original.is_active ? "Desactivar" : "Activar"}
            </Button>
          </div>
        ),
      },
    ],
    [form],
  );

  async function onSubmit(values: FormValues) {
    const payload = { academic_term_id: values.academic_term_id.trim(), subject_id: values.subject_id.trim(), teacher_id: values.teacher_id.trim(), section_label: values.section_label.trim() };
    try {
      await save.trigger(payload);
      toast.add({ title: editing ? "Grupo actualizado" : "Grupo creado", type: "success" });
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        for (const [k, msg] of Object.entries(toFieldErrors(err))) form.setError(k as keyof FormValues, { message: msg });
        return;
      }
      toast.add({ title: "No se pudo guardar", description: getErrorMessage(err), type: "error" });
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Grupos" description="Gestiona grupos académicos." />
      <div className="flex justify-end"><Button onClick={() => { setEditing(null); form.reset({ academic_term_id: "", subject_id: "", teacher_id: "", section_label: "" }); setOpen(true); }}>Crear grupo</Button></div>
      {isLoading && !data ? <TableSkeleton rows={8} columns={6} /> : error ? <ErrorState error={error} onRetry={() => mutate()} /> : !data?.length ? <EmptyState icon={<UsersRound className="size-6 text-muted-foreground" />} title="Sin grupos" description="No hay grupos registrados." /> : <DataTable columns={columns} data={data} emptyMessage="Sin grupos." />}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-lg"><form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
          <SheetHeader><SheetTitle>{editing ? "Editar grupo" : "Crear grupo"}</SheetTitle><SheetDescription>Usa IDs válidos según la API.</SheetDescription></SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4"><FieldGroup>
            {(["academic_term_id","subject_id","teacher_id","section_label"] as const).map((name) => (
              <Field key={name}><FieldLabel htmlFor={name}>{name}</FieldLabel><Input id={name} {...form.register(name)} /><FieldError>{form.formState.errors[name]?.message}</FieldError></Field>
            ))}
          </FieldGroup></div>
          <SheetFooter><Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={save.isMutating}>Cancelar</Button><Button type="submit" disabled={save.isMutating}>{save.isMutating ? <Spinner /> : null}Guardar</Button></SheetFooter>
        </form></SheetContent>
      </Sheet>

      <ConfirmDialog open={Boolean(confirm)} onOpenChange={(o) => !o && setConfirm(null)} title={confirm?.is_active ? "Desactivar grupo" : "Activar grupo"} description="Confirma la acción." confirmLabel={confirm?.is_active ? "Desactivar" : "Activar"} destructive={confirm?.is_active} onConfirm={async () => { if (confirm) await toggle.trigger({ id: confirm.id, active: !confirm.is_active }); }} />
    </div>
  );
}
