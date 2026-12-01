import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Car,
  ClipboardList,
  FileText,
  LockKeyhole,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/env";

export const metadata: Metadata = {
  title: "Control de acceso institucional",
  description:
    "Supervisa los accesos de personas y vehículos de la Universidad Popular del Cesar desde un solo lugar.",
};

/* ────────────────────────────────────────────────────────────
   Contenido
   ──────────────────────────────────────────────────────────── */

const NAV_LINKS = [
  { href: "#funciones", label: "Funciones" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#roles", label: "Roles" },
] as const;

const FEATURES: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: ClipboardList,
    title: "Historial de entradas y salidas",
    description:
      "Cada paso por una portería queda registrado con fecha, hora y punto de control, listo para consultar y filtrar.",
  },
  {
    icon: UsersRound,
    title: "Usuarios y visitantes",
    description:
      "Administra estudiantes, docentes, personal y visitantes desde un único directorio.",
  },
  {
    icon: Car,
    title: "Control de vehículos",
    description:
      "Asocia vehículos a sus propietarios y revisa qué placas ingresaron al campus.",
  },
  {
    icon: FileText,
    title: "Reportes exportables",
    description:
      "Genera informes por rango de fechas, sede o tipo de usuario para compartirlos con tu equipo.",
  },
  {
    icon: LockKeyhole,
    title: "Permisos por rol",
    description:
      "Cada persona ve solo las herramientas que necesita para su función.",
  },
  {
    icon: Activity,
    title: "Accesos denegados a la vista",
    description:
      "Identifica de inmediato los intentos no autorizados y dales seguimiento.",
  },
];

const STEPS = [
  {
    title: "Ingresa con tu cuenta institucional",
    description:
      "Accede con tus credenciales. Tu rol define qué módulos aparecen en el panel.",
  },
  {
    title: "Consulta lo que ocurre en el campus",
    description:
      "Revisa accesos recientes, filtra por fecha o punto de control y abre el detalle de cada evento.",
  },
  {
    title: "Gestiona y actúa",
    description:
      "Actualiza usuarios, registra visitantes y descarga reportes sin salir de la plataforma.",
  },
] as const;

const ROLES = [
  {
    title: "Vigilancia",
    description:
      "Registra y consulta accesos en tiempo real desde la portería.",
  },
  {
    title: "Administración",
    description:
      "Gestiona usuarios, vehículos y configuración de la plataforma.",
  },
  {
    title: "Dirección",
    description:
      "Revisa indicadores y reportes para tomar decisiones informadas.",
  },
] as const;

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacidad" },
  { href: "/terms", label: "Términos" },
  { href: "/contact", label: "Contacto" },
] as const;

/* Datos de ejemplo para la vista ilustrativa (no son datos reales) */
const SAMPLE_EVENTS: {
  type: "entry" | "exit" | "denied";
  who: string;
  where: string;
  time: string;
}[] = [
  { type: "entry", who: "Docente", where: "Portería principal", time: "07:42" },
  { type: "exit", who: "Estudiante", where: "Portería norte", time: "07:39" },
  { type: "denied", who: "Visitante", where: "Parqueadero", time: "07:31" },
  {
    type: "entry",
    who: "Personal administrativo",
    where: "Portería principal",
    time: "07:24",
  },
];

const EVENT_STYLES = {
  entry: { label: "Entrada", icon: LogIn, dot: "bg-[var(--chart-entry)]" },
  exit: { label: "Salida", icon: LogOut, dot: "bg-[var(--chart-exit)]" },
  denied: {
    label: "Denegado",
    icon: ShieldCheck,
    dot: "bg-[var(--chart-denied)]",
  },
} as const;

/* Altura relativa (%) de entradas y salidas por franja horaria */
const SAMPLE_BARS = [
  { hour: "6", entry: 18, exit: 4 },
  { hour: "7", entry: 62, exit: 10 },
  { hour: "8", entry: 88, exit: 14 },
  { hour: "9", entry: 54, exit: 22 },
  { hour: "10", entry: 36, exit: 28 },
  { hour: "11", entry: 30, exit: 40 },
  { hour: "12", entry: 44, exit: 58 },
  { hour: "13", entry: 52, exit: 36 },
] as const;

/* ────────────────────────────────────────────────────────────
   Piezas reutilizables
   ──────────────────────────────────────────────────────────── */

function BrandLogo({ className = "h-9 sm:h-11" }: { className?: string }) {
  return (
    <Link
      href="/"
      className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-white dark:px-3 dark:py-1.5"
      aria-label={`${APP_NAME}, inicio`}
    >
      <Image
        src="/logo-upc.png"
        alt="Universidad Popular del Cesar"
        width={320}
        height={120}
        priority
        className={`w-auto ${className}`}
      />
    </Link>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
        {description}
      </p>
    </div>
  );
}

/* Vista ilustrativa del panel: es el elemento protagonista del hero */
function DashboardPreview() {
  return (
    <figure className="relative">
      <div
        className="overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-primary/15"
        aria-hidden
      >
        {/* Barra superior tipo ventana */}
        <div className="flex items-center justify-between border-b bg-muted/50 px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            Panel de accesos
          </span>
          <span className="w-10" />
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {/* Indicadores */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: "Entradas",
                value: "1.248",
                tone: "bg-[var(--chart-entry)]",
              },
              {
                label: "Salidas",
                value: "986",
                tone: "bg-[var(--chart-exit)]",
              },
              {
                label: "Denegados",
                value: "7",
                tone: "bg-[var(--chart-denied)]",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border bg-background p-3"
              >
                <div className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${item.tone}`} />
                  <span className="text-xs text-muted-foreground">
                    {item.label}
                  </span>
                </div>
                <p className="mt-1.5 text-xl font-semibold tabular-nums sm:text-2xl">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Gráfico de barras por hora */}
          <div className="rounded-xl border bg-background p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Accesos por hora</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-sm bg-(--chart-entry)" />
                  Entradas
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-sm bg-(--chart-exit)" />
                  Salidas
                </span>
              </div>
            </div>
            <div className="mt-4 flex h-28 items-end gap-2 sm:gap-3">
              {SAMPLE_BARS.map((bar) => (
                <div
                  key={bar.hour}
                  className="flex h-full flex-1 flex-col justify-end gap-1"
                >
                  <div className="flex flex-1 items-end gap-0.5">
                    <div
                      className="w-1/2 rounded-t-sm bg-(--chart-entry)"
                      style={{ height: `${bar.entry}%` }}
                    />
                    <div
                      className="w-1/2 rounded-t-sm bg-(--chart-exit)"
                      style={{ height: `${bar.exit}%` }}
                    />
                  </div>
                  <span className="text-center text-[10px] text-muted-foreground">
                    {bar.hour}h
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Eventos recientes */}
          <ul className="divide-y rounded-xl border bg-background">
            {SAMPLE_EVENTS.map((event) => {
              const style = EVENT_STYLES[event.type];
              const Icon = style.icon;
              return (
                <li
                  key={`${event.who}-${event.time}`}
                  className="flex items-center gap-3 px-3 py-2.5"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{event.who}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {event.where}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${style.dot}`} />
                    <span className="text-xs text-muted-foreground">
                      {style.label}
                    </span>
                  </div>
                  <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                    {event.time}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">
        Vista ilustrativa con datos de ejemplo
      </figcaption>
    </figure>
  );
}

/* ────────────────────────────────────────────────────────────
   Página
   ──────────────────────────────────────────────────────────── */

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Header ─────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-6 lg:px-8">
          <BrandLogo className="h-9 sm:h-12" />

          <nav
            className="flex items-center gap-1 sm:gap-2"
            aria-label="Navegación principal"
          >
            <div className="hidden items-center md:flex">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/contact"
                className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Soporte
              </Link>
            </div>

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
        {/* Franja institucional: verde y amarillo de la marca */}
        <div className="flex h-1" aria-hidden>
          <span className="flex-1 bg-upc-green-dark" />
          <span className="w-1/6 bg-upc-yellow" />
        </div>
      </header>

      <main>
        {/* ── Hero ─────────────────────────────────────── */}
        <section className="relative overflow-hidden border-b">
          {/* Cuadrícula tenue, solo para dar textura al fondo */}
          <div
            className="pointer-events-none absolute inset-0 -z-10 opacity-60 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
            aria-hidden
          />

          <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-14 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 text-sm font-medium text-primary">
                <BadgeCheck className="size-4" aria-hidden />
                Plataforma oficial de la Universidad Popular del Cesar
              </p>

              <h1 className="mt-6 max-w-2xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Sabe quién entra y sale del campus, en tiempo real.
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-muted-foreground">
                {APP_NAME} reúne el control de acceso de personas y vehículos
                para que vigilancia y administración consulten, gestionen y
                actúen desde un solo lugar.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/login" />}
                >
                  Ingresar al panel
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/contact" />}
                >
                  Contactar soporte
                </Button>
              </div>

              <p className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShieldCheck className="size-4" aria-hidden />
                </span>
                Acceso exclusivo para personal autorizado
              </p>
            </div>

            <DashboardPreview />
          </div>
        </section>

        {/* ── Funciones ────────────────────────────────── */}
        <section
          id="funciones"
          className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-16 sm:px-6 lg:px-8 lg:py-24"
        >
          <SectionHeading
            title="Todo lo que necesitas para controlar los accesos"
            description="Herramientas sencillas para equipos que necesitan claridad, sin pasos innecesarios."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border bg-card p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-base font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ── Cómo funciona (secuencia real: tres pasos) ── */}
        <section
          id="como-funciona"
          className="scroll-mt-24 border-y bg-muted/40"
        >
          <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
            <SectionHeading
              title="Empieza en tres pasos"
              description="De iniciar sesión a tener tus reportes, sin capacitaciones largas."
            />

            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative flex gap-4 md:block">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground"
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                  {/* Línea conectora entre pasos (solo desktop) */}
                  {index < STEPS.length - 1 && (
                    <span
                      className="absolute left-14 -right-6 top-5 hidden h-px bg-border md:block"
                      aria-hidden
                    />
                  )}
                  <div className="md:mt-5">
                    <h3 className="text-base font-semibold">{step.title}</h3>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Roles ────────────────────────────────────── */}
        <section
          id="roles"
          className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-16 sm:px-6 lg:px-8 lg:py-24"
        >
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <SectionHeading
              title="Cada rol ve lo que necesita"
              description="La plataforma adapta el panel a la función de cada persona, para trabajar con información relevante y proteger los datos sensibles."
            />

            <dl className="divide-y rounded-2xl border bg-card">
              {ROLES.map((role) => (
                <div
                  key={role.title}
                  className="flex flex-col gap-1 p-6 sm:flex-row sm:gap-8"
                >
                  <dt className="w-40 shrink-0 font-semibold">{role.title}</dt>
                  <dd className="text-sm leading-6 text-muted-foreground">
                    {role.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── Llamado final ────────────────────────────── */}
        <section className="px-5 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-12 sm:py-16">
            <span
              className="absolute inset-x-0 top-0 h-1.5 bg-upc-yellow"
              aria-hidden
            />
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  ¿Listo para revisar los accesos de hoy?
                </h2>
                <p className="mt-4 text-pretty text-primary-foreground/80">
                  Ingresa con tu cuenta institucional. Si no tienes acceso o
                  necesitas ayuda, escríbenos.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="bg-upc-yellow text-upc-black hover:bg-upc-yellow/90"
                  nativeButton={false}
                  render={<Link href="/login" />}
                >
                  Ingresar al panel
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  nativeButton={false}
                  render={<Link href="/contact" />}
                >
                  <Mail data-icon="inline-start" aria-hidden />
                  Escribir a soporte
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="border-t bg-muted/30">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex flex-col gap-3">
            <BrandLogo className="h-8" />
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {APP_NAME}. Universidad Popular del
              Cesar.
            </p>
          </div>
          <nav aria-label="Enlaces legales" className="flex gap-5 text-sm">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
