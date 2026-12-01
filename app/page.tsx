import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardList,
  GalleryVerticalEnd,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/env";

export const metadata: Metadata = {
  title: "Control de acceso institucional",
  description:
    "Supervisa los accesos institucionales de la Universidad Popular del Cesar desde un solo lugar.",
};

const features = [
  {
    icon: ClipboardList,
    title: "Trazabilidad clara",
    description:
      "Consulta entradas y salidas con información ordenada para tomar decisiones oportunas.",
  },
  {
    icon: UsersRound,
    title: "Gestión centralizada",
    description:
      "Administra usuarios, visitantes y vehículos desde módulos conectados.",
  },
  {
    icon: ShieldCheck,
    title: "Protección por roles",
    description:
      "Cada persona ve únicamente las herramientas que necesita para su función.",
  },
];

const previewModules = [
  { icon: ClipboardList, label: "Eventos" },
  { icon: UsersRound, label: "Usuarios" },
  { icon: LockKeyhole, label: "Acceso seguro" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label={`${APP_NAME}, inicio`}
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
              <GalleryVerticalEnd className="size-4" aria-hidden />
            </span>
            <span className="text-base font-semibold tracking-tight">
              {APP_NAME}
            </span>
          </Link>

          <nav
            className="flex items-center gap-2"
            aria-label="Navegación principal"
          >
            <Link
              href="/contact"
              className="hidden px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              Soporte
            </Link>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              Ingresar
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Button>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b bg-[linear-gradient(135deg,var(--background),color-mix(in_oklch,var(--primary)_8%,var(--background))_55%,var(--background))]">
          <div className="mx-auto grid w-full max-w-7xl gap-14 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-24">
            <div>
              <Badge
                variant="outline"
                className="border-primary/25 bg-background/70 px-3 py-1 text-primary"
              >
                <Building2 data-icon="inline-start" aria-hidden />
                Universidad Popular del Cesar
              </Badge>

              <h1 className="mt-7 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
                Un campus conectado, seguro y fácil de supervisar.
              </h1>
              <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
                {APP_NAME} reúne la información operativa del control de acceso
                institucional para que tu equipo pueda consultar, gestionar y
                actuar con confianza.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/login" />}
                >
                  Acceso administrativo
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/contact" />}
                >
                  Conocer soporte
                </Button>
              </div>

              <p className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <BadgeCheck className="size-4" aria-hidden />
                </span>
                Plataforma protegida para personal autorizado
              </p>
            </div>

            {/* Vista ilustrativa: las cifras son de ejemplo, no datos reales */}
            <figure className="relative">
              <div
                className="rounded-3xl border bg-card p-4 shadow-2xl shadow-primary/10 sm:p-6"
                aria-hidden
              >
                <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-primary-foreground/75">
                        Panel institucional
                      </p>
                      <p className="mt-2 text-2xl font-semibold">
                        Todo bajo control
                      </p>
                    </div>
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/15">
                      <ShieldCheck className="size-5" />
                    </span>
                  </div>
                  <div className="mt-8 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-primary-foreground/10 p-4">
                      <p className="text-xs text-primary-foreground/70">
                        Accesos hoy
                      </p>
                      <p className="mt-1 text-2xl font-semibold tabular-nums">
                        1.248
                      </p>
                    </div>
                    <div className="rounded-xl bg-primary-foreground/10 p-4">
                      <p className="text-xs text-primary-foreground/70">
                        Personal activo
                      </p>
                      <p className="mt-1 text-2xl font-semibold tabular-nums">
                        386
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-3 p-2 pt-5 sm:grid-cols-3">
                  {previewModules.map(({ icon: Icon, label }) => (
                    <div key={label} className="rounded-xl bg-muted/60 p-3">
                      <Icon className="size-4 text-primary" />
                      <p className="mt-2 text-xs font-medium">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <figcaption className="mt-3 text-center text-xs text-muted-foreground">
                Vista ilustrativa con datos de ejemplo
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              La información correcta, en el momento correcto.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Una experiencia sencilla para equipos de vigilancia y
              administración que necesitan claridad sin pasos innecesarios.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border bg-card p-6 transition-shadow hover:shadow-lg hover:shadow-primary/5"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/30">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm text-muted-foreground sm:flex-row lg:px-8">
          <p>
            © {new Date().getFullYear()} {APP_NAME}
          </p>
          <nav aria-label="Enlaces legales" className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground">
              Privacidad
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Términos
            </Link>
            <Link href="/contact" className="hover:text-foreground">
              Contacto
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
