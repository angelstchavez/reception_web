"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useSWR from "swr";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { readersService } from "@/features/readers/services/readers.service";
import { ApiError, getErrorMessage, toFieldErrors } from "@/lib/api/errors";
import type { AccessPointCreate, AccessPointRead, AccessPointUpdate } from "@/types";

import { useSaveAccessPoint } from "../hooks/use-save-access-point";
import { accessPointSchema, type AccessPointInput } from "../schemas";

function normalizeId(value: string | null | undefined) {
  return value && value.trim() ? value : null;
}

export function AccessPointFormSheet({
  open,
  onOpenChange,
  accessPoint,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accessPoint: AccessPointRead | null;
}) {
  const editing = Boolean(accessPoint);
  const { trigger, isMutating } = useSaveAccessPoint(accessPoint?.id);
  const readersQuery = useSWR(open ? ["readers", "active-options"] : null, () =>
    readersService.list({ is_active: true, limit: 200, offset: 0 }),
  );

  const form = useForm<AccessPointInput>({
    resolver: zodResolver(accessPointSchema),
    defaultValues: {
      name: "",
      location: "",
      point_type: "peatonal",
      entry_reader_id: "",
      exit_reader_id: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      accessPoint
        ? {
            name: accessPoint.name,
            location: accessPoint.location,
            point_type: accessPoint.point_type,
            entry_reader_id: accessPoint.entry_reader_id ?? "",
            exit_reader_id: accessPoint.exit_reader_id ?? "",
          }
        : {
            name: "",
            location: "",
            point_type: "peatonal",
            entry_reader_id: "",
            exit_reader_id: "",
          },
    );
  }, [open, accessPoint, form]);

  const pointType = form.watch("point_type");
  const readers = readersQuery.data ?? [];
  const compatibleReaders = useMemo(() => {
    if (pointType === "vehicular") return readers.filter((r) => r.operation_type === "vehicular");
    return readers.filter((r) => r.operation_type === "entrada" || r.operation_type === "salida");
  }, [readers, pointType]);

  async function onSubmit(values: AccessPointInput) {
    const payload: AccessPointCreate | AccessPointUpdate = editing
      ? {
          name: values.name.trim(),
          location: values.location.trim(),
          entry_reader_id: normalizeId(values.entry_reader_id as string | null),
          exit_reader_id: normalizeId(values.exit_reader_id as string | null),
        }
      : {
          name: values.name.trim(),
          location: values.location.trim(),
          point_type: values.point_type,
          entry_reader_id: normalizeId(values.entry_reader_id as string | null),
          exit_reader_id: normalizeId(values.exit_reader_id as string | null),
        };

    try {
      await trigger(payload);
      toast.add({ title: editing ? "Punto de acceso actualizado" : "Punto de acceso creado", type: "success" });
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        const fieldErrors = toFieldErrors(err);
        for (const [field, message] of Object.entries(fieldErrors)) {
          form.setError(field as keyof AccessPointInput, { message });
        }
        if (!Object.keys(fieldErrors).length) {
          toast.add({ title: "No se pudo guardar", description: getErrorMessage(err), type: "error" });
        }
        return;
      }
      toast.add({ title: "No se pudo guardar el punto de acceso", description: getErrorMessage(err), type: "error" });
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl">
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
          <SheetHeader>
            <SheetTitle>{editing ? "Editar punto de acceso" : "Nuevo punto de acceso"}</SheetTitle>
            <SheetDescription>Configura ubicación, tipo y lectores asociados.</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <FieldGroup>
              <Field><FieldLabel htmlFor="name">Nombre</FieldLabel><Input id="name" {...form.register("name")} /><FieldError>{form.formState.errors.name?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="location">Ubicación</FieldLabel><Input id="location" {...form.register("location")} /><FieldError>{form.formState.errors.location?.message}</FieldError></Field>

              <Field>
                <FieldLabel htmlFor="point_type">Tipo</FieldLabel>
                <Select value={pointType} onValueChange={(v) => form.setValue("point_type", v as AccessPointInput["point_type"], { shouldValidate: true })} disabled={editing}>
                  <SelectTrigger id="point_type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="peatonal">Peatonal</SelectItem>
                    <SelectItem value="vehicular">Vehicular</SelectItem>
                  </SelectContent>
                </Select>
                {editing ? <p className="text-xs text-muted-foreground">El tipo no se puede cambiar.</p> : null}
                <FieldError>{form.formState.errors.point_type?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="entry_reader_id">Lector de entrada</FieldLabel>
                <Select value={(form.watch("entry_reader_id") as string) || "none"} onValueChange={(v) => form.setValue("entry_reader_id", v === "none" ? "" : v, { shouldValidate: true })}>
                  <SelectTrigger id="entry_reader_id"><SelectValue placeholder="Sin lector" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin lector</SelectItem>
                    {compatibleReaders.map((r) => <SelectItem key={r.id} value={r.id}>{r.identifier} · {r.location}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FieldError>{form.formState.errors.entry_reader_id?.message as string | undefined}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="exit_reader_id">Lector de salida</FieldLabel>
                <Select value={(form.watch("exit_reader_id") as string) || "none"} onValueChange={(v) => form.setValue("exit_reader_id", v === "none" ? "" : v, { shouldValidate: true })}>
                  <SelectTrigger id="exit_reader_id"><SelectValue placeholder="Sin lector" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin lector</SelectItem>
                    {compatibleReaders.map((r) => <SelectItem key={r.id} value={r.id}>{r.identifier} · {r.location}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FieldError>{form.formState.errors.exit_reader_id?.message as string | undefined}</FieldError>
              </Field>
            </FieldGroup>
          </div>

          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isMutating}>Cancelar</Button>
            <Button type="submit" disabled={isMutating}>{isMutating ? <Spinner /> : null}{editing ? "Guardar cambios" : "Crear punto"}</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}