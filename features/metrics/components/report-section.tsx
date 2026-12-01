import { cn } from "@/lib/utils";

export function ReportSection({
  id,
  title,
  description,
  actions,
  children,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const headingId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("scroll-mt-20 space-y-2 print:break-inside-avoid print:space-y-2", className)}
    >
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h2 id={headingId} className="text-base font-semibold tracking-tight">
            {title}
          </h2>
          {description ? (
            <p className="text-xs text-muted-foreground print:hidden">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="shrink-0 print:hidden">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
