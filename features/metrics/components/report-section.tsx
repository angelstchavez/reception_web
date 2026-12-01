export function ReportSection({
  id,
  title,
  description,
  actions,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const headingId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-20 space-y-3 print:break-inside-avoid print:space-y-2"
    >
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h2 id={headingId} className="text-lg font-semibold tracking-tight">
            {title}
          </h2>
          {description ? (
            <p className="text-sm text-muted-foreground print:hidden">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="shrink-0 print:hidden">{actions}</div>
        ) : null}
      </div>
      {children}
    </section>
  );
}
