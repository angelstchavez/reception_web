import { cn } from "@/lib/utils";

/**
 * Fondo "Volcanic" con los tonos del verde primario (matiz 145).
 * Los colores salen de las variables `--volcano-*` de globals.css, que
 * cambian con el tema (:root = claro, .dark = oscuro). Para forzar la versión
 * oscura en una zona aunque el tema sea claro (p. ej. el panel del login),
 * envuélvela en un elemento con la clase `dark`.
 *
 * Decorativo: no recibe foco ni clics. Colócalo como primer hijo de un
 * contenedor `relative overflow-hidden` y pon el contenido con `relative`.
 *
 * Las capas se apilan en orden DOM (abajo → arriba): degradado → puntos →
 * brillos → viñeta → grano. (El snippet original usaba z-index negativos
 * invertidos y el degradado tapaba al resto.)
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
  /** Oscurece bordes y parte inferior (solo tiene sentido en la versión oscura). */
  vignette?: boolean;
  /** Grano fino. En fondos de app conviene apagarlo: aclara los negros. */
  grain?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 isolate overflow-hidden",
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

      {/* 2. Retícula de puntos (dos mallas desfasadas) */}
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
      {vignette ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at center, transparent 25%, rgba(0,0,0,0.21) 58%, rgba(0,0,0,0.91) 100%), linear-gradient(to bottom, transparent 45%, rgba(0,0,0,0.78) 100%)",
          }}
        />
      ) : null}

      {/* 5. Grano */}
      {grain ? (
        <div
          className="absolute inset-0 mix-blend-soft-light"
          style={{ opacity: 0.23, backgroundImage: NOISE }}
        />
      ) : null}
    </div>
  );
}
