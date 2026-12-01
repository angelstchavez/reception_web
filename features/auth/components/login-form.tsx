"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  TriangleAlert,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

import { useAuth } from "../auth-provider";
import { homeForRole } from "@/lib/auth/permissions";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function loginErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 401) return "Correo o contraseña incorrectos.";
    if (err.status === 429)
      return "Demasiados intentos. Inténtalo de nuevo en unos minutos.";
    return err.message || "No se pudo iniciar sesión.";
  }
  return "No se pudo iniciar sesión. Revisa tu conexión e inténtalo de nuevo.";
}

/** Solo permite redirecciones internas (evita open redirect). */
function getSafeNext(next: string | null): string | null {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  function handlePasswordKey(e: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(e.getModifierState("CapsLock"));
  }

  function validate(cleanEmail: string): boolean {
    let nextEmailError: string | undefined;
    let nextPasswordError: string | undefined;

    if (!cleanEmail) nextEmailError = "Ingresa tu correo electrónico.";
    else if (!EMAIL_REGEX.test(cleanEmail))
      nextEmailError =
        "Escribe un correo válido, por ejemplo usuario@unicesar.edu.co.";

    if (!password) nextPasswordError = "Ingresa tu contraseña.";

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    // Lleva el foco al primer campo con error
    if (nextEmailError) document.getElementById("email")?.focus();
    else if (nextPasswordError) document.getElementById("password")?.focus();

    return !nextEmailError && !nextPasswordError;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const cleanEmail = email.trim();
    setFormError(null);
    if (!validate(cleanEmail)) return;

    setLoading(true);
    try {
      const me = await login(cleanEmail, password);
      const target =
        getSafeNext(searchParams.get("next")) ?? homeForRole(me.role);
      router.replace(target);
      router.refresh();
      // No se apaga `loading` aquí: el botón sigue bloqueado mientras navega.
    } catch (err) {
      setFormError(loginErrorMessage(err));
      setPassword("");
      setLoading(false);
      document.getElementById("password")?.focus();
    }
  }

  const emailDescribedBy = emailError ? "email-error" : undefined;
  const passwordDescribedBy =
    [
      passwordError ? "password-error" : null,
      capsLock ? "caps-lock-hint" : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("space-y-8", className)} {...props}>
      <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
        <FieldGroup>
          {formError ? (
            <Alert variant="destructive" id="login-error" role="alert">
              <AlertCircle aria-hidden />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <Field>
            <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                placeholder="usuario@unicesar.edu.co"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(undefined);
                }}
                disabled={loading}
                aria-invalid={emailError || formError ? true : undefined}
                aria-describedby={emailDescribedBy}
                className="h-11 pl-9"
              />
            </div>
            <FieldError id="email-error" message={emailError} />
          </Field>

          <Field>
            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
            <div className="relative">
              <LockKeyhole
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(undefined);
                }}
                onKeyDown={handlePasswordKey}
                onKeyUp={handlePasswordKey}
                onBlur={() => setCapsLock(false)}
                disabled={loading}
                aria-invalid={passwordError || formError ? true : undefined}
                aria-describedby={passwordDescribedBy}
                className="h-11 pl-9 pr-11"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground"
                onClick={() => setShowPassword((v) => !v)}
                disabled={loading}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              </Button>
            </div>
            <FieldError id="password-error" message={passwordError} />
            {capsLock ? (
              <p
                id="caps-lock-hint"
                className="flex items-center gap-1.5 text-sm text-muted-foreground"
              >
                <TriangleAlert className="size-4 text-upc-yellow" aria-hidden />
                Bloq Mayús está activado.
              </p>
            ) : null}
          </Field>

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full text-base"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" aria-hidden />
                Iniciando sesión…
              </>
            ) : (
              "Iniciar sesión"
            )}
          </Button>
        </FieldGroup>
      </form>

      <div className="space-y-4 border-t pt-6 text-center text-sm text-muted-foreground">
        <p>
          ¿Problemas para ingresar?{" "}
          <Link
            href="/contact"
            className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Contacta a soporte
          </Link>
        </p>
        <p className="text-xs leading-5">
          Al iniciar sesión aceptas los{" "}
          <Link
            href="/terms"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Términos de Servicio
          </Link>{" "}
          y la{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Política de Privacidad
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
