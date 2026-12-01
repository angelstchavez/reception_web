"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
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
import { ApiError, getErrorMessage, toFieldErrors } from "@/lib/api/errors";
import type { ReaderCreate, ReaderRead, ReaderUpdate } from "@/types";

import { useSaveReader } from "../hooks/use-save-reader";
import { READER_OPERATION_OPTIONS, READER_STATUS_OPTIONS } from "../lib/labels";
import { readerSchema, type ReaderInput } from "../schemas";

function toPayload(values: ReaderInput, editing: boolean): ReaderCreate | ReaderUpdate {
  const base = {
    identifier: values.identifier.trim(),
    device_type: values.device_type.trim(),
    manufacturer: values.manufacturer.trim(),
    model: values.model.trim(),
    location: values.location.trim(),
    status: values.status,
    logical_address: values.logical_address.trim(),
    physical_address: values.physical_address?.trim() || null,
    communication_protocol: values.communication_protocol.trim(),
    operation_type: values.operation_type,
  };
  if (!editing) return base as ReaderCreate;
  return base as ReaderUpdate;
}

export function ReaderFormSheet({
  open,
  onOpenChange,
  reader,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reader: ReaderRead | null;
}) {
  const editing = Boolean(reader);
  const { trigger, isMutating } = useSaveReader(reader?.id);
  const form = useForm<ReaderInput>({
    resolver: zodResolver(readerSchema),
    defaultValues: {
      identifier: "",
      device_type: "",
      manufacturer: "",
      model: "",
      location: "",
      status: "active",
      logical_address: "",
      physical_address: "",
      communication_protocol: "",
      operation_type: "entrada",
    },
  });

  useEffect(() => {
    if (!open) return;
    if (reader) {
      form.reset({
        identifier: reader.identifier,
        device_type: reader.device_type,
        manufacturer: reader.manufacturer,
        model: reader.model,
        location: reader.location,
        status: reader.status,
        logical_address: reader.logical_address,
        physical_address: reader.physical_address ?? "",
        communication_protocol: reader.communication_protocol,
        operation_type: reader.operation_type,
      });
    } else {
      form.reset({
        identifier: "",
        device_type: "",
        manufacturer: "",
        model: "",
        location: "",
        status: "active",
        logical_address: "",
        physical_address: "",
        communication_protocol: "",
        operation_type: "entrada",
      });
    }
  }, [open, reader, form]);

  async function onSubmit(values: ReaderInput) {
    try {
      await trigger(toPayload(values, editing));
      toast.add({
        title: editing ? "Lector actualizado" : "Lector creado",
        type: "success",
      });
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        const fieldErrors = toFieldErrors(err);
        for (const [field, message] of Object.entries(fieldErrors)) {
          form.setError(field as keyof ReaderInput, { message });
        }
        return;
      }
      toast.add({
        title: "No se pudo guardar el lector",
        description: getErrorMessage(err),
        type: "error",
      });
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl">
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
          <SheetHeader>
            <SheetTitle>{editing ? "Editar lector" : "Registrar lector"}</SheetTitle>
            <SheetDescription>
              Configura los datos operativos y de comunicación del lector.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <FieldGroup>
              <Field><FieldLabel htmlFor="identifier">Identificador</FieldLabel><Input id="identifier" {...form.register("identifier")} /><FieldError>{form.formState.errors.identifier?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="device_type">Tipo de dispositivo</FieldLabel><Input id="device_type" {...form.register("device_type")} /><FieldError>{form.formState.errors.device_type?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="manufacturer">Fabricante</FieldLabel><Input id="manufacturer" {...form.register("manufacturer")} /><FieldError>{form.formState.errors.manufacturer?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="model">Modelo</FieldLabel><Input id="model" {...form.register("model")} /><FieldError>{form.formState.errors.model?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="location">Ubicación</FieldLabel><Input id="location" {...form.register("location")} /><FieldError>{form.formState.errors.location?.message}</FieldError></Field>

              <Field>
                <FieldLabel htmlFor="operation_type">Tipo de operación</FieldLabel>
                <Select value={form.watch("operation_type")} onValueChange={(v) => form.setValue("operation_type", v as ReaderInput["operation_type"], { shouldValidate: true })}>
                  <SelectTrigger id="operation_type"><SelectValue /></SelectTrigger>
                  <SelectContent>{READER_OPERATION_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                </Select>
                <FieldError>{form.formState.errors.operation_type?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="status">Estado operativo</FieldLabel>
                <Select value={form.watch("status")} onValueChange={(v) => form.setValue("status", v as ReaderInput["status"], { shouldValidate: true })}>
                  <SelectTrigger id="status"><SelectValue /></SelectTrigger>
                  <SelectContent>{READER_STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                </Select>
                <FieldError>{form.formState.errors.status?.message}</FieldError>
              </Field>

              <Field><FieldLabel htmlFor="logical_address">Dirección lógica</FieldLabel><Input id="logical_address" {...form.register("logical_address")} /><FieldError>{form.formState.errors.logical_address?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="physical_address">Dirección física (opcional)</FieldLabel><Input id="physical_address" {...form.register("physical_address")} /><FieldError>{form.formState.errors.physical_address?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="communication_protocol">Protocolo de comunicación</FieldLabel><Input id="communication_protocol" {...form.register("communication_protocol")} /><FieldError>{form.formState.errors.communication_protocol?.message}</FieldError></Field>
            </FieldGroup>
          </div>

          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isMutating}>Cancelar</Button>
            <Button type="submit" disabled={isMutating}>{isMutating ? <Spinner /> : null}{editing ? "Guardar cambios" : "Crear lector"}</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}