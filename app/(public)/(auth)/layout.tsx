import Link from "next/link";
import { GalleryVerticalEnd, ShieldCheck } from "lucide-react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { APP_NAME } from "@/lib/env";
import { VolcanicOliveBackground } from "@/features/auth/components/volcanic-olive-background";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacidad" },
  { href: "/terms", label: "Términos" },
  { href: "/contact", label: "Contacto" },
] as const;

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <aside className="relative isolate hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-10">
        <VolcanicOliveBackground />

        <Link
          href="/"
          className="relative flex w-fit items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label={`${APP_NAME}, inicio`}
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <GalleryVerticalEnd className="size-4" aria-hidden />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            {APP_NAME}
          </span>
        </Link>

        <div className="relative max-w-md space-y-5 [text-shadow:0_1px_12px_rgb(0_0_0/0.45)]">
          <h2 className="text-balance text-4xl font-semibold tracking-tight">
            La operación del campus, en buenas manos.
          </h2>
          <p className="text-pretty leading-7 text-white/80">
            Consulta accesos, gestiona usuarios y mantén la información
            institucional organizada desde un solo lugar.
          </p>
          <p className="flex items-center gap-2 pt-2 text-xs text-white/70">
            <ShieldCheck className="size-4" aria-hidden />
            Acceso exclusivo para personal autorizado
          </p>
        </div>
      </aside>

      {/* ── Columna del formulario ─────────────────────── */}
      <div className="flex min-h-screen min-w-0 flex-col bg-background">
        <header className="flex h-16 items-center justify-between px-6">
          {/* En móvil el panel de marca no existe: el logo vive aquí */}
          <Link
            href="/"
            className="flex items-center gap-3 lg:invisible"
            aria-label={`${APP_NAME}, inicio`}
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <GalleryVerticalEnd className="size-4" aria-hidden />
            </span>
            <span className="text-base font-semibold tracking-tight">
              {APP_NAME}
            </span>
          </Link>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-8">
          {children}
        </main>

        <footer className="px-6 py-6 text-sm text-muted-foreground">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {APP_NAME}
            </p>
            <nav
              aria-label="Enlaces legales"
              className="flex items-center gap-4"
            >
              {LEGAL_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="transition-colors hover:text-foreground"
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
