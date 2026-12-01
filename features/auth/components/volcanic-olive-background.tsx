
import { cn } from "@/lib/utils";

/**
 * Fondo "Volcanic" con paleta oscura permanente.
 *
 * Fuerza el tema dark independientemente del tema global de la aplicación.
 * Utiliza las variables --volcano-* definidas en globals.css dentro de .dark.
 *
 * Decorativo: no recibe foco ni clics. Colócalo como primer hijo de un
 * contenedor relative overflow-hidden y pon el contenido con relative.
 *
 * Capas (abajo → arriba):
 * degradado → puntos → brillos → viñeta → grano.
 */

const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

export function VolcanicOliveBackground({
  className,
  vignette = true,
  grain = true,
}: {
  className?: string;
  /** Oscurece los bordes y la parte inferior. */
  vignette?: boolean;
  /** Añade una textura de grano fino. */
  grain?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "dark pointer-events-none absolute inset-0 isolate overflow-hidden",
        className,
      )}
    >
      {/* 1. Degradado base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(79deg, var(--volcano-0) 0%, var(--volcano-1) 19%, var(--volcano-2) 34%, var(--volcano-3) 55%, var(--volcano-4) 82%, var(--volcano-5) 100%)",
        }}
      />

      {/* 2. Retícula de puntos */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 25% 25%, var(--volcano-dot-a) 1px, transparent 1px), radial-gradient(circle at 75% 75%, var(--volcano-dot-b) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          opacity: 0.6,
        }}
      />

      {/* 3. Brillos */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 54% 5%, var(--volcano-sheen), transparent 38%), radial-gradient(ellipse at 53% 33%, var(--volcano-glow), transparent 42%)",
        }}
      />

      {/* 4. Viñeta */}
      {vignette && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at center, transparent 25%, rgba(0,0,0,0.21) 58%, rgba(0,0,0,0.91) 100%), linear-gradient(to bottom, transparent 45%, rgba(0,0,0,0.78) 100%)",
          }}
        />
      )}

      {/* 5. Grano */}
      {grain && (
        <div
          className="absolute inset-0 mix-blend-soft-light"
          style={{
            opacity: 0.23,
            backgroundImage: NOISE,
          }}
        />
      )}
    </div>
  );
}
