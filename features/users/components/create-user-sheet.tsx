/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "@/components/data/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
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
import { CREATABLE_ROLES, ROLE_LABEL } from "@/lib/constants/roles";
import { ApiError, getErrorMessage, toFieldErrors } from "@/lib/api/errors";
import type { UserCreate } from "@/types";

import { useCreateUser } from "../hooks/use-create-user";
import { createUserSchema, type CreateUserInput } from "../schemas";

// Roles con acceso amplio: crear una cuenta así es una operación sensible y pide confirmación.
const PRIVILEGED_ROLES = ["admin", "coordinador"] as const;

export function CreateUserSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const { trigger, isMutating } = useCreateUser();
  const [pendingPayload, setPendingPayload] = useState<UserCreate | null>(null);

  const form = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      role: "guard",
      institutional_id: "",
    },
  });

  useEffect(() => {
    if (!open) {
      form.reset();
      setShowPassword(false);
    }
  }, [open, form]);

  function onSubmit(values: CreateUserInput) {
    const payload: UserCreate = {
      full_name: values.full_name.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      role: values.role,
      ...(values.institutional_id && values.institutional_id.trim()
        ? { institutional_id: values.institutional_id.trim() }
        : {}),
    } as UserCreate;

    if ((PRIVILEGED_ROLES as readonly string[]).includes(values.role)) {
      setPendingPayload(payload);
      return;
    }
    return submit(payload);
  }

  async function submit(payload: UserCreate) {
    try {
      const user = await trigger(payload);
      toast.add({
        title: "Usuario creado",
        description: `Se creó la cuenta de ${user.full_name ?? user.email}.`,
        type: "success",
      });
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        form.setError("email", { message: "Ese correo ya está registrado" });
        return;
      }
      if (err instanceof ApiError && err.status === 422) {
        const fieldErrors = toFieldErrors(err);
        for (const [field, message] of Object.entries(fieldErrors)) {
          form.setError(field as keyof CreateUserInput, { message });
        }
        return;
      }
      toast.add({
        title: "No se pudo crear el usuario",
        description: getErrorMessage(err, "Inténtalo de nuevo."),
        type: "error",
      });
    }
  }

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex h-full flex-col"
        >
          <SheetHeader>
            <SheetTitle>Nuevo usuario</SheetTitle>
            <SheetDescription>
              Se creará la cuenta con acceso al sistema. El correo debe ser
              único.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="full_name">Nombre completo</FieldLabel>
                <Input
                  id="full_name"
                  {...form.register("full_name")}
                  autoComplete="name"
                />
                <FieldError>
                  {form.formState.errors.full_name?.message}
                </FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Correo</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...form.register("email")}
                />
                <FieldError>{form.formState.errors.email?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Contraseña</FieldLabel>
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
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </InputGroupButton>
                </InputGroup>
                <FieldError>
                  {form.formState.errors.password?.message}
                </FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="role">Rol</FieldLabel>
                <Select
                  value={form.watch("role")}
                  onValueChange={(v) =>
                    form.setValue("role", v as CreateUserInput["role"], {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CREATABLE_ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {ROLE_LABEL[r]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError>{form.formState.errors.role?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="institutional_id">
                  ID institucional{" "}
                  <span className="text-muted-foreground">(opcional)</span>
                </FieldLabel>
                <Input
                  id="institutional_id"
                  maxLength={50}
                  {...form.register("institutional_id")}
                />
                <FieldError>
                  {form.formState.errors.institutional_id?.message}
                </FieldError>
              </Field>
            </FieldGroup>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isMutating}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isMutating}>
              {isMutating ? <Spinner /> : null}
              Crear usuario
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
    <ConfirmDialog
      open={pendingPayload !== null}
      onOpenChange={(next) => !next && setPendingPayload(null)}
      title="Crear cuenta con acceso amplio"
      description={`Vas a crear una cuenta con rol ${pendingPayload ? ROLE_LABEL[pendingPayload.role as keyof typeof ROLE_LABEL] ?? pendingPayload.role : ""}. Esa cuenta podrá operar el panel con permisos elevados. La acción queda registrada con tu usuario.`}
      confirmLabel="Crear cuenta"
      destructive
      onConfirm={async () => {
        if (pendingPayload) await submit(pendingPayload);
        setPendingPayload(null);
      }}
    />
    </>
  );
}
