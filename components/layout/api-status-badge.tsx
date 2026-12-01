"use client";

import useSWR from "swr";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

async function fetchHealth(): Promise<boolean> {
  try {
    const res = await fetch("/api/reception", { credentials: "include" });
    return res.ok;
  } catch {
    return false;
  }
}

export function ApiStatusBadge({ className }: { className?: string }) {
  const { data, isLoading } = useSWR<boolean>("api/health", fetchHealth, {
    refreshInterval: 60_000,
    dedupingInterval: 30_000,
    revalidateOnFocus: false,
  });

  const online = data === true;
  const label = isLoading
    ? "Verificando…"
    : online
      ? "API en línea"
      : "Sin conexión";

  return (
    <Badge
      variant="outline"
      role="status"
      aria-live="polite"
      className={cn(
        "h-7 gap-2 rounded-full px-2.5 font-normal text-muted-foreground",
        !isLoading && !online && "border-destructive/40 text-destructive",
        className,
      )}
    >
      <span className="relative flex size-2" aria-hidden>
        {online && (
          <span className="absolute inline-flex size-full rounded-full bg-emerald-500/60 motion-safe:animate-ping" />
        )}
        <span
          className={cn(
            "relative inline-flex size-2 rounded-full",
            isLoading
              ? "bg-muted-foreground/50"
              : online
                ? "bg-emerald-500"
                : "bg-destructive",
          )}
        />
      </span>
      <span className="sr-only sm:not-sr-only">{label}</span>
    </Badge>
  );
}
