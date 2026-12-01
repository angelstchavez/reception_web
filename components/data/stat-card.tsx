import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  href,
  loading,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  href?: string;
  loading?: boolean;
  className?: string;
}) {
  const body = (
    <CardContent className="space-y-2 p-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {href ? (
          <ArrowUpRight
            className="size-4 text-muted-foreground transition-transform group-hover/stat:-translate-y-0.5 group-hover/stat:translate-x-0.5"
            aria-hidden
          />
        ) : null}
      </div>
      {loading ? (
        <Skeleton className="h-9 w-24" />
      ) : (
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {value}
        </p>
      )}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </CardContent>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "group/stat block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className,
        )}
      >
        <Card className="h-full transition-colors group-hover/stat:bg-muted/40">
          {body}
        </Card>
      </Link>
    );
  }
  return <Card className={cn("h-full", className)}>{body}</Card>;
}
