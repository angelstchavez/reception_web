import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede al panel de control de acceso institucional.",
  robots: { index: false, follow: false },
};

/** Reserva el espacio del formulario mientras carga, para evitar saltos de layout. */
function LoginFormSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-11 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="h-11 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="h-11 animate-pulse rounded-lg bg-muted" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm space-y-8">
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight">
          Bienvenido de nuevo
        </h1>
        <p className="text-pretty text-sm leading-6 text-muted-foreground">
          Inicia sesión con tu correo institucional para acceder al panel.
        </p>
      </header>

      <Suspense fallback={<LoginFormSkeleton />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
