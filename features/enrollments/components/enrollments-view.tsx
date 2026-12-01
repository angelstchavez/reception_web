"use client";

import { useState } from "react";
import { BookUser } from "lucide-react";
import { useForm } from "react-hook-form";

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
import { formatDateTime } from "@/lib/format/date";
import type { EnrollmentRead } from "@/types";

import { useCreateEnrollment, useDeactivateEnrollment, useEnrollments } from "../hooks/use-enrollments";

export function EnrollmentsView() {
  const { data, error, isLoading, mutate } = useEnrollments({ limit: 200, offset: 0 });
  const create = useCreateEnrollment();
  const deactivate = useDeactivateEnrollment();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState<EnrollmentRead | null>(null);
  const form = useForm<{ student_id: string; group_id: string }>({ defaultValues: { student_id: "", group_id: "" } });

  const columns: DataTableColumns<EnrollmentRead> = [
    { id: "student", header: "Estudiante", cell: ({ row }) => row.original.student_id.slice(0, 8) },
    { id: "group", header: "Grupo", cell: ({ row }) => row.original.group_id.slice(0, 8) },
    { id: "active", header: "Activa", cell: ({ row }) => (row.original.is_active ? "Sí" : "No") },
    { id: "created", header: "Creada", cell: ({ row }) => formatDateTime(row.original.created_at) },
    { id: "actions", header: "", cell: ({ row }) => row.original.is_active ? <Button size="sm" variant="destructive" onClick={() => setConfirm(row.original)}>Desactivar</Button> : null },
  ];

  async function onSubmit(values: { student_id: string; group_id: string }) {
    try {
      await create.trigger({ student_id: values.student_id.trim(), group_id: values.group_id.trim() });
      toast.add({ title: "Inscripción creada", type: "success" });
      setOpen(false);
      form.reset({ student_id: "", group_id: "" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        for (const [k, msg] of Object.entries(toFieldErrors(err))) form.setError(k as "student_id" | "group_id", { message: msg });
        return;
      }
      toast.add({ title: "No se pudo crear inscripción", description: getErrorMessage(err), type: "error" });
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Inscripciones" description="Gestiona inscripciones de estudiantes a grupos." />
      <div className="flex justify-end"><Button onClick={() => setOpen(true)}>Crear inscripción</Button></div>
      {isLoading && !data ? <TableSkeleton rows={8} columns={5} /> : error ? <ErrorState error={error} onRetry={() => mutate()} /> : !data?.length ? <EmptyState icon={<BookUser className="size-6 text-muted-foreground" />} title="Sin inscripciones" description="No hay inscripciones registradas." /> : <DataTable columns={columns} data={data} emptyMessage="Sin inscripciones." />}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-lg"><form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
          <SheetHeader><SheetTitle>Crear inscripción</SheetTitle><SheetDescription>Ingresa IDs válidos de estudiante y grupo.</SheetDescription></SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4"><FieldGroup>
            <Field><FieldLabel htmlFor="student_id">Student ID</FieldLabel><Input id="student_id" {...form.register("student_id")} /><FieldError>{form.formState.errors.student_id?.message}</FieldError></Field>
            <Field><FieldLabel htmlFor="group_id">Group ID</FieldLabel><Input id="group_id" {...form.register("group_id")} /><FieldError>{form.formState.errors.group_id?.message}</FieldError></Field>
          </FieldGroup></div>
          <SheetFooter><Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={create.isMutating}>Cancelar</Button><Button type="submit" disabled={create.isMutating}>{create.isMutating ? <Spinner /> : null}Crear</Button></SheetFooter>
        </form></SheetContent>
      </Sheet>

      <ConfirmDialog open={Boolean(confirm)} onOpenChange={(o) => !o && setConfirm(null)} title="Desactivar inscripción" description="La inscripción quedará inactiva." confirmLabel="Desactivar" destructive onConfirm={async () => { if (confirm) await deactivate.trigger(confirm.id); }} />
    </div>
  );
}
