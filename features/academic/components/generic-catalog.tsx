"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { ActiveBadge } from "@/components/data/active-badge";
import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { DataTable, type DataTableColumns } from "@/components/data/data-table";
import { EmptyState } from "@/components/data/empty-state";
import { ErrorState } from "@/components/data/error-state";
import { TableSkeleton } from "@/components/data/table-skeleton";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ApiError, getErrorMessage, toFieldErrors } from "@/lib/api/errors";

type Item = { id: string; is_active: boolean; [k: string]: unknown };

type FieldDef = { name: string; label: string; type?: "text" | "date" | "number"; required?: boolean };

export function GenericCatalog<T extends Item>({
  title,
  description,
  icon,
  data,
  error,
  isLoading,
  mutate,
  fields,
  columns,
  onSave,
  onToggle,
  saving,
  _toggling,
  getDefaults,
  toPayload,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  data: T[] | undefined;
  error: unknown;
  isLoading: boolean;
  mutate: () => void;
  fields: FieldDef[];
  columns: { id: string; header: string; cell: (row: T) => React.ReactNode }[];
  onSave: (id: string | undefined, payload: Record<string, unknown>) => Promise<unknown>;
  onToggle: (arg: { id: string; active: boolean }) => Promise<unknown>;
  saving: boolean;
  _toggling?: boolean;
  getDefaults: (item: T | null) => Record<string, unknown>;
  toPayload: (values: Record<string, unknown>, editing: boolean) => Record<string, unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [confirm, setConfirm] = useState<T | null>(null);
  const form = useForm<Record<string, unknown>>({ defaultValues: getDefaults(null) });

  const tableCols = useMemo<DataTableColumns<T>>(() => [
    ...columns.map((c) => ({ id: c.id, header: c.header, cell: ({ row }: { row: { original: T } }) => c.cell(row.original) })),
    { id: "active", header: "Activo", cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} /> },
    {
      id: "actions", header: "", cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { setEditing(row.original); form.reset(getDefaults(row.original)); setOpen(true); }}>Editar</Button>
          <Button size="sm" variant={row.original.is_active ? "destructive" : "secondary"} onClick={() => setConfirm(row.original)}>
            {row.original.is_active ? "Desactivar" : "Activar"}
          </Button>
        </div>
      ),
    },
  ], [columns, form, getDefaults]);

  async function submit(values: Record<string, unknown>) {
    try {
      await onSave(editing?.id, toPayload(values, Boolean(editing)));
      toast.add({ title: editing ? "Actualizado" : "Creado", type: "success" });
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        for (const [k, msg] of Object.entries(toFieldErrors(err))) form.setError(k, { message: msg });
        return;
      }
      toast.add({ title: "No se pudo guardar", description: getErrorMessage(err), type: "error" });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div><h3 className="text-lg font-semibold">{title}</h3><p className="text-sm text-muted-foreground">{description}</p></div>
        <Button onClick={() => { setEditing(null); form.reset(getDefaults(null)); setOpen(true); }}>Crear</Button>
      </div>
      {isLoading && !data ? <TableSkeleton rows={6} columns={columns.length + 2} /> : error ? <ErrorState error={error} onRetry={mutate} /> : !data?.length ? (
        <EmptyState icon={icon} title={`Sin ${title.toLowerCase()}`} description="No hay registros." />
      ) : <DataTable columns={tableCols} data={data} emptyMessage="Sin registros." />}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-lg">
          <form onSubmit={form.handleSubmit(submit)} className="flex h-full flex-col">
            <SheetHeader><SheetTitle>{editing ? `Editar ${title.toLowerCase()}` : `Crear ${title.toLowerCase()}`}</SheetTitle><SheetDescription>Completa los campos requeridos.</SheetDescription></SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                {fields.map((f) => (
                  <Field key={f.name}>
                    <FieldLabel htmlFor={f.name}>{f.label}</FieldLabel>
                    <Input id={f.name} type={f.type ?? "text"} {...form.register(f.name)} />
                    <FieldError>{(form.formState.errors[f.name]?.message as string | undefined) ?? undefined}</FieldError>
                  </Field>
                ))}
              </FieldGroup>
            </div>
            <SheetFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={saving}>Cancelar</Button>
              <Button type="submit" disabled={saving}>{saving ? <Spinner /> : null}Guardar</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog open={Boolean(confirm)} onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm?.is_active ? "Desactivar" : "Activar"}
        description={confirm?.is_active ? "El registro quedará inactivo. Los registros que dependen de él (programas, materias, grupos, bloques de horario o matrículas) NO se desactivan automáticamente: revísalos antes de continuar." : "El registro volverá a estar activo."}
        confirmLabel={confirm?.is_active ? "Desactivar" : "Activar"}
        destructive={confirm?.is_active}
        onConfirm={async () => { if (confirm) await onToggle({ id: confirm.id, active: !confirm.is_active }); }} />
    </div>
  );
}
