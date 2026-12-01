import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/data/table-skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-10 w-full max-w-md" />
      <TableSkeleton rows={8} columns={5} />
    </div>
  );
}
