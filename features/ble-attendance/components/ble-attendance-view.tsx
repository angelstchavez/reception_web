"use client";

import { useMemo, useState } from "react";
import { Bluetooth } from "lucide-react";
import { useForm } from "react-hook-form";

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
import type { BleAttendanceListSummary } from "@/types";

import { useAddBleStudent, useBleListDetail, useBleLists, useCreateBleList } from "../hooks/use-ble-attendance";

export function BleAttendanceView() {
  const { data, error, isLoading, mutate } = useBleLists({ limit: 100, offset: 0 });
  const [open, setOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = useBleListDetail(detailId);
  const create = useCreateBleList();
  const addStudent = useAddBleStudent(detailId ?? "");
  const createForm = useForm<{ name: string; schedule_block_id: string }>({ defaultValues: { name: "", schedule_block_id: "" } });
  const studentForm = useForm<{ student_id: string }>({ defaultValues: { student_id: "" } });

  const columns = useMemo<DataTableColumns<BleAttendanceListSummary>>(
    () => [
      { id: "name", header: "Nombre", cell: ({ row }) => <button className="font-medium underline-offset-4 hover:underline" onClick={() => setDetailId(row.original.id)}>{row.original.name}</button> },
      { id: "subject", header: "Materia", cell: ({ row }) => row.original.subject_code ?? "—" },
      { id: "attended", header: "Asistentes", cell: ({ row }) => row.original.total_attended },
      { id: "created", header: "Creado", cell: ({ row }) => formatDateTime(row.original.created_at) },
    ],
    [],
  );

  async function onCreate(values: { name: string; schedule_block_id: string }) {
    try {
      await create.trigger({ name: values.name.trim(), subject_code: values.schedule_block_id.trim() || "NA", subject_name: values.name.trim(), group_code: "NA" });
      toast.add({ title: "Lista creada", type: "success" });
      setOpen(false);
      createForm.reset({ name: "", schedule_block_id: "" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) { for (const [k, m] of Object.entries(toFieldErrors(err))) createForm.setError(k as "name" | "schedule_block_id", { message: m }); return; }
      toast.add({ title: "No se pudo crear la lista", description: getErrorMessage(err), type: "error" });
    }
  }

  async function onAddStudent(values: { student_id: string }) {
    if (!detailId) return;
    try {
      await addStudent.trigger({ student_id: values.student_id.trim() });
      toast.add({ title: "Estudiante agregado", type: "success" });
      studentForm.reset({ student_id: "" });
    } catch (err) {
      toast.add({ title: "No se pudo agregar", description: getErrorMessage(err), type: "error" });
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Asistencia BLE" description="Listas de asistencia BLE por bloque horario." />
      <div className="flex justify-end"><Button onClick={() => setOpen(true)}>Crear lista</Button></div>

      {isLoading && !data ? <TableSkeleton rows={8} columns={3} /> : error ? <ErrorState error={error} onRetry={() => mutate()} /> : !data?.length ? <EmptyState icon={<Bluetooth className="size-6 text-muted-foreground" />} title="Sin listas BLE" description="No hay listas registradas." /> : <DataTable columns={columns} data={data} emptyMessage="Sin listas." />}

      <Sheet open={open} onOpenChange={setOpen}><SheetContent className="w-full sm:max-w-lg"><form onSubmit={createForm.handleSubmit(onCreate)} className="flex h-full flex-col">
        <SheetHeader><SheetTitle>Crear lista BLE</SheetTitle><SheetDescription>Crea una lista con metadatos mínimos.</SheetDescription></SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 py-4"><FieldGroup>
          <Field><FieldLabel htmlFor="name">Nombre</FieldLabel><Input id="name" {...createForm.register("name")} /><FieldError>{createForm.formState.errors.name?.message}</FieldError></Field>
          <Field><FieldLabel htmlFor="schedule_block_id">Código materia (temporal)</FieldLabel><Input id="schedule_block_id" {...createForm.register("schedule_block_id")} /><FieldError>{createForm.formState.errors.schedule_block_id?.message}</FieldError></Field>
        </FieldGroup></div>
        <SheetFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit" disabled={create.isMutating}>{create.isMutating ? <Spinner /> : null}Crear</Button></SheetFooter>
      </form></SheetContent></Sheet>

      <Sheet open={Boolean(detailId)} onOpenChange={(o) => !o && setDetailId(null)}><SheetContent className="w-full sm:max-w-xl">
        <SheetHeader><SheetTitle>Detalle lista BLE</SheetTitle><SheetDescription>Agrega estudiantes por ID.</SheetDescription></SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {detail.isLoading ? <TableSkeleton rows={4} columns={2} /> : detail.error ? <ErrorState error={detail.error} onRetry={() => detail.mutate()} /> : detail.data ? (
            <>
              <div className="text-sm"><div className="font-medium">{detail.data.name}</div><div className="text-muted-foreground">Materia: {detail.data.subject_code ?? "—"}</div></div>
              <form onSubmit={studentForm.handleSubmit(onAddStudent)} className="flex gap-2 items-end">
                <Field className="flex-1"><FieldLabel htmlFor="student_id">Student ID</FieldLabel><Input id="student_id" {...studentForm.register("student_id")} /></Field>
                <Button type="submit" disabled={addStudent.isMutating}>{addStudent.isMutating ? <Spinner /> : null}Agregar</Button>
              </form>
              <div className="space-y-2">{(detail.data.records ?? []).map((s) => <div key={s.student_id} className="rounded-md border px-3 py-2 text-sm">{s.student_id} {s.full_name ? `· ${s.full_name}` : ""}</div>)}{!detail.data.records?.length ? <p className="text-sm text-muted-foreground">Sin registros.</p> : null}</div>
            </>
          ) : null}
        </div>
      </SheetContent></Sheet>
    </div>
  );
}
