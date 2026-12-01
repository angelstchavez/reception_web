import { Skeleton } from "@/components/ui/skeleton";

export function TableSkeleton({
  rows = 8,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  const grid = { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };

  return (
    <div
      className="overflow-hidden rounded-xl border bg-card"
      role="status"
      aria-busy="true"
      aria-label="Cargando tabla"
    >
      <div className="grid gap-4 border-b bg-muted/40 px-4 py-3" style={grid}>
        {Array.from({ length: columns }).map((_, j) => (
          <Skeleton key={j} className="h-3 w-2/3" />
        ))}
      </div>
      <div className="divide-y">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="grid gap-4 px-4 py-3.5" style={grid}>
            {Array.from({ length: columns }).map((__, j) => (
              <Skeleton key={j} className="h-4" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
