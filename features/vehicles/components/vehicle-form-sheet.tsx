"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-provider";
import { ApiError, getErrorMessage, toFieldErrors } from "@/lib/api/errors";
import { apiClient } from "@/lib/api/client";
import type { UploadResponse, VehicleCreate, VehicleRead, VehicleUpdate } from "@/types";

import { useSaveVehicle } from "../hooks/use-save-vehicle";
import { normalizePlate } from "../lib/plate";
import { vehicleSchema, type VehicleInput } from "../schemas";

export function VehicleFormSheet({ open, onOpenChange, vehicle }: { open: boolean; onOpenChange: (o: boolean) => void; vehicle: VehicleRead | null; }) {
  const editing = Boolean(vehicle);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { trigger, isMutating } = useSaveVehicle(vehicle?.id);
  const [uploading, setUploading] = useState(false);

  const form = useForm<VehicleInput>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: { plate: "", vehicle_type: "automovil", brand: "", model: "", color: "", photo_key: "", owner_id: "" },
  });

  useEffect(() => {
    if (!open) return;
    form.reset(vehicle ? {
      plate: vehicle.plate, vehicle_type: vehicle.vehicle_type, brand: vehicle.brand, model: vehicle.model, color: vehicle.color, photo_key: "", owner_id: vehicle.owner_id,
    } : { plate: "", vehicle_type: "automovil", brand: "", model: "", color: "", photo_key: "", owner_id: "" });
  }, [open, vehicle, form]);

  async function onFileChange(file: File | null) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      form.setError("photo_key", { message: "Solo se permiten imágenes JPG, PNG o WEBP" }); return;
    }
    if (file.size > 5 * 1024 * 1024) { form.setError("photo_key", { message: "La imagen no debe superar 5 MB" }); return; }
    const fd = new FormData();
    fd.append("file", file);
    try {
      setUploading(true);
      const res = await apiClient.upload<UploadResponse>("/uploads", fd);
      form.setValue("photo_key", res.key, { shouldValidate: true });
      toast.add({ title: "Imagen subida", type: "success" });
    } catch (err) {
      toast.add({ title: "No se pudo subir la imagen", description: getErrorMessage(err), type: "error" });
    } finally { setUploading(false); }
  }

  async function onSubmit(values: VehicleInput) {
    const payload: VehicleCreate | VehicleUpdate = editing
      ? { vehicle_type: values.vehicle_type, brand: values.brand.trim(), model: values.model.trim(), color: values.color.trim(), ...(values.photo_key ? { photo_key: values.photo_key } : {}) }
      : { plate: normalizePlate(values.plate), vehicle_type: values.vehicle_type, brand: values.brand.trim(), model: values.model.trim(), color: values.color.trim(), photo_key: values.photo_key, ...(isAdmin && values.owner_id ? { owner_id: values.owner_id } : {}) };
    try {
      await trigger(payload);
      toast.add({ title: editing ? "Vehículo actualizado" : "Vehículo registrado", type: "success" });
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        const fieldErrors = toFieldErrors(err);
        for (const [field, message] of Object.entries(fieldErrors)) form.setError(field as keyof VehicleInput, { message });
        if (!Object.keys(fieldErrors).length) toast.add({ title: "Error de validación", description: getErrorMessage(err), type: "error" });
        return;
      }
      if (err instanceof ApiError && err.status === 409) { form.setError("plate", { message: "La placa ya está registrada" }); return; }
      toast.add({ title: "No se pudo guardar el vehículo", description: getErrorMessage(err), type: "error" });
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl">
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
          <SheetHeader>
            <SheetTitle>{editing ? "Editar vehículo" : "Registrar vehículo"}</SheetTitle>
            <SheetDescription>La placa no se puede cambiar después del registro.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <FieldGroup>
              <Field><FieldLabel htmlFor="plate">Placa</FieldLabel><Input id="plate" {...form.register("plate")} disabled={editing} /><FieldError>{form.formState.errors.plate?.message}</FieldError></Field>
              <Field>
                <FieldLabel htmlFor="vehicle_type">Tipo</FieldLabel>
                <Select value={form.watch("vehicle_type")} onValueChange={(v) => form.setValue("vehicle_type", v as VehicleInput["vehicle_type"], { shouldValidate: true })}>
                  <SelectTrigger id="vehicle_type"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="automovil">Automóvil</SelectItem><SelectItem value="motocicleta">Motocicleta</SelectItem></SelectContent>
                </Select>
              </Field>
              <Field><FieldLabel htmlFor="brand">Marca</FieldLabel><Input id="brand" {...form.register("brand")} /><FieldError>{form.formState.errors.brand?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="model">Modelo</FieldLabel><Input id="model" {...form.register("model")} /><FieldError>{form.formState.errors.model?.message}</FieldError></Field>
              <Field><FieldLabel htmlFor="color">Color</FieldLabel><Input id="color" {...form.register("color")} /><FieldError>{form.formState.errors.color?.message}</FieldError></Field>
              {isAdmin ? <Field><FieldLabel htmlFor="owner_id">Owner ID (solo admin)</FieldLabel><Input id="owner_id" {...form.register("owner_id")} placeholder="UUID del propietario" disabled={editing} /><FieldError>{form.formState.errors.owner_id?.message}</FieldError></Field> : null}
              <Field>
                <FieldLabel htmlFor="photo">Foto del vehículo {editing ? "(opcional)" : ""}</FieldLabel>
                <Input id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => onFileChange(e.target.files?.[0] ?? null)} />
                <input type="hidden" {...form.register("photo_key")} />
                <FieldError>{form.formState.errors.photo_key?.message}</FieldError>
              </Field>
            </FieldGroup>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isMutating || uploading}>Cancelar</Button>
            <Button type="submit" disabled={isMutating || uploading}>{isMutating || uploading ? <Spinner /> : null}{editing ? "Guardar cambios" : "Registrar vehículo"}</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}