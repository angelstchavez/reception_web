import Image from "next/image";
import Link from "next/link";
import {
  ClipboardList,
  ShieldCheck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { APP_NAME } from "@/lib/env";
import { VolcanicOliveBackground } from "@/features/auth/components/volcanic-olive-background";

const LOGO_ALT = "Universidad Popular del Cesar";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacidad" },
  { href: "/terms", label: "Términos" },
  { href: "/contact", label: "Contacto" },
] as const;

const BRAND_POINTS: { icon: LucideIcon; text: string }[] = [
  {
    icon: ClipboardList,
    text: "Historial de entradas y salidas de personas y vehículos",
  },
  { icon: UsersRound, text: "Gestión de usuarios y visitantes" },
  { icon: ShieldCheck, text: "Permisos según tu rol" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      {/* Salto directo al formulario para teclado y lectores de pantalla */}
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg focus:ring-2 focus:ring-ring"
      >
        Saltar al contenido
      </a>

      {/* ── Panel de marca (solo desktop) ───────────────── */}
      <aside className="relative isolate hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <VolcanicOliveBackground />

        {/* Franja amarilla institucional en el borde del panel */}
        <span
          className="absolute inset-y-0 right-0 z-10 w-1.5 bg-upc-yellow"
          aria-hidden
        />

        {/* El logo es verde: va sobre tarjeta blanca para contrastar con el fondo oscuro */}
        <Link
          href="/"
          className="relative w-fit rounded-2xl bg-white px-5 py-3 shadow-lg shadow-black/20 ring-1 ring-white/40 outline-none transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label={`${APP_NAME}, inicio`}
        >
          <Image
            src="/logo-upc.png"
            alt={LOGO_ALT}
            width={320}
            height={120}
            priority
            className="h-12 w-auto xl:h-14"
          />
        </Link>

        <div className="relative max-w-lg space-y-8 [text-shadow:0_1px_12px_rgb(0_0_0/0.45)]">
          <div className="space-y-4">
            <p className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">
              El control de acceso del campus, en un solo lugar.
            </p>
            <p className="text-pretty text-base leading-7 text-white/80 xl:text-lg">
              Consulta accesos, gestiona usuarios y mantén la información
              institucional organizada.
            </p>
          </div>

          <ul className="space-y-3">
            {BRAND_POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 backdrop-blur">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="text-white/90">{text}</span>
              </li>
            ))}
          </ul>

          <p className="flex items-center gap-2 border-t border-white/20 pt-5 text-xs text-white/75">
            <ShieldCheck className="size-4 shrink-0" aria-hidden />
            Acceso exclusivo para personal autorizado
          </p>
        </div>
      </aside>

      {/* ── Columna del formulario ─────────────────────── */}
      <div className="flex min-h-dvh min-w-0 flex-col bg-background">
        {/* Franja institucional visible en móvil y tablet */}
        <div className="flex h-1 lg:hidden" aria-hidden>
          <span className="flex-1 bg-upc-green-dark" />
          <span className="w-1/6 bg-upc-yellow" />
        </div>

        <header className="flex h-20 items-center justify-between px-6 sm:px-8">
          {/* En móvil/tablet el panel de marca no existe: el logo vive aquí */}
          <Link
            href="/"
            className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden dark:bg-white dark:px-3 dark:py-1.5"
            aria-label={`${APP_NAME}, inicio`}
          >
            <Image
              src="/logo-upc.png"
              alt={LOGO_ALT}
              width={320}
              height={120}
              priority
              className="h-9 w-auto sm:h-11"
            />
          </Link>

          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <main
          id="contenido"
          className="flex flex-1 items-center justify-center px-6 py-8 sm:px-8"
        >
          {children}
        </main>

        <footer className="px-6 py-6 text-sm text-muted-foreground sm:px-8">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-center sm:text-left">
              © {new Date().getFullYear()} {APP_NAME}
            </p>
            <nav
              aria-label="Enlaces legales"
              className="flex items-center gap-5"
            >
              {LEGAL_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}
