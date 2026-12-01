import { VolcanicOliveBackground } from "@/features/auth/components/volcanic-olive-background";

const FADE = "linear-gradient(to bottom, black 0%, black 15%, transparent 70%)";

export function AppBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background print:hidden dark:bg-[oklch(0.1_0.006_145)]"
    >
      <div
        className="absolute inset-0 hidden dark:block dark:opacity-55"
        style={{ maskImage: FADE, WebkitMaskImage: FADE }}
      >
        <VolcanicOliveBackground vignette={false} grain={false} />
      </div>

      <div className="absolute inset-0 hidden dark:block dark:bg-[linear-gradient(to_bottom,transparent_45%,oklch(0.07_0.004_145)_100%)]" />
    </div>
  );
}
