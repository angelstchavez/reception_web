"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, getErrorMessage, toFieldErrors } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format/date";
import type { VisitorCreate } from "@/types";

import { useCreateVisitor } from "../hooks/use-create-visitor";
import { createVisitorSchema, type CreateVisitorInput } from "../schemas";

function toBogotaIso(value: string): string {
  const normalized = value.length === 16 ? `${value}:00` : value;
  return `${normalized}-05:00`;
}

export function CreateVisitorForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState<{ fullName: string; expiresAt: string } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);
  const { trigger, isMutating } = useCreateVisitor();

  const form = useForm<CreateVisitorInput>({
    resolver: zodResolver(createVisitorSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      access_expires_at: "",
    },
  });

  async function onSubmit(values: CreateVisitorInput) {
    setServerError(null);

    const payload: VisitorCreate = {
      full_name: values.full_name.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      access_expires_at: toBogotaIso(values.access_expires_at),
    };

    try {
      const user = await trigger(payload);
      setCreatedPassword(values.password);
      setSuccess({
        fullName: user.full_name ?? values.full_name,
        expiresAt: payload.access_expires_at,
      });
      form.reset({
        full_name: "",
        email: "",
        password: "",
        access_expires_at: "",
      });
      setShowPassword(false);
      form.setFocus("full_name");
    } catch (err) {
      setCreatedPassword(null);

      if (err instanceof ApiError && err.status === 409) {
        form.setError("email", { message: "Ese correo ya está registrado" });
        setServerError("Ese correo ya está registrado");
        return;
      }

      if (err instanceof ApiError && err.status === 422) {
        const fieldErrors = toFieldErrors(err);
        for (const [field, message] of Object.entries(fieldErrors)) {
          form.setError(field as keyof CreateVisitorInput, { message });
        }

        const detail = typeof err.detail === "string" ? err.detail : "";
        const dateMessage =
          fieldErrors.access_expires_at ||
          (/futuro/i.test(detail)
            ? "La fecha de vencimiento debe estar en el futuro"
            : null);
        if (dateMessage) {
          form.setError("access_expires_at", { message: dateMessage });
          setServerError(dateMessage);
          return;
        }

        setServerError(getErrorMessage(err, "Revisa los datos e inténtalo de nuevo."));
        return;
      }

      if (err instanceof ApiError && err.status === 403) {
        setServerError("Tu rol no puede crear visitantes.");
        return;
      }

      setServerError(getErrorMessage(err, "No se pudo crear el visitante."));
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="full_name">Nombre completo</FieldLabel>
            <Input id="full_name" autoComplete="name" {...form.register("full_name")} />
            <FieldError>{form.formState.errors.full_name?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...form.register("email")}
            />
            <FieldError>{form.formState.errors.email?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="password">Contraseña temporal</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...form.register("password")}
              />
              <InputGroupButton
                type="button"
                size="icon-xs"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroup>
            <FieldError>{form.formState.errors.password?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="access_expires_at">Válido hasta</FieldLabel>
            <Input
              id="access_expires_at"
              type="datetime-local"
              {...form.register("access_expires_at")}
            />
            <FieldError>{form.formState.errors.access_expires_at?.message}</FieldError>
          </Field>
        </FieldGroup>

        {serverError ? (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        ) : null}

        <Button type="submit" disabled={isMutating}>
          {isMutating ? <Spinner /> : null}
          Crear visitante
        </Button>
      </form>

      {success ? (
        <div role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
          Visitante <span className="font-medium">{success.fullName}</span> creado. Acceso
          válido hasta {formatDateTime(success.expiresAt)}.
          {createdPassword ? (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Contraseña temporal: {createdPassword}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigator.clipboard.writeText(createdPassword)}
              >
                <Copy className="size-3.5" aria-hidden />
                Copiar
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}