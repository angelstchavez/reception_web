import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function ChartSkeleton({
  height = 256,
  className,
}: {
  height?: number;
  className?: string;
}) {
  return (
    <Skeleton
      className={cn("w-full rounded-xl", className)}
      style={{ height }}
      role="status"
      aria-label="Cargando gráfico"
    />
  );
}
