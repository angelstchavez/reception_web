import { describeReason } from "@/lib/labels/denial-reasons";

import type { DenialReasonSlice } from "../types";

export function DenialReasonsList({ data }: { data: DenialReasonSlice[] }) {
  const total = data.reduce((acc, p) => acc + p.count, 0);

  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Sin rechazos en el rango.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {data.map((p) => {
        const pct = total > 0 ? (p.count / total) * 100 : 0;
        return (
          <li key={p.reason} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                {describeReason(p.reason)}
              </span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                <span className="font-medium text-foreground">{p.count}</span>
                {" · "}
                {pct.toFixed(1)}%
              </span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-muted"
              role="presentation"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  backgroundColor: "var(--chart-denied)",
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
