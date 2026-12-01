import { Skeleton } from "@/components/ui/skeleton";

export function ChartSkeleton({ height = 256 }: { height?: number }) {
  return (
    <Skeleton
      className="w-full rounded-xl"
      style={{ height }}
      role="status"
      aria-label="Cargando gráfico"
    />
  );
}
