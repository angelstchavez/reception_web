import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { topHours } from "../lib/normalize";
import type { HourlyPoint } from "../types";

export function PeakHoursTable({ hours }: { hours: HourlyPoint[] }) {
  const peaks = topHours(hours, 5);

  if (peaks.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Sin actividad en el rango.
      </p>
    );
  }

  const max = Math.max(...peaks.map((p) => p.total), 1);

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-12 pl-4">#</TableHead>
          <TableHead>Hora</TableHead>
          <TableHead className="hidden w-1/2 sm:table-cell">
            Volumen relativo
          </TableHead>
          <TableHead className="pr-4 text-right">Entradas + salidas</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {peaks.map((p, i) => (
          <TableRow key={p.hour}>
            <TableCell className="pl-4 tabular-nums text-muted-foreground">
              {i + 1}
            </TableCell>
            <TableCell className="font-medium tabular-nums">
              {String(p.hour).padStart(2, "0")}:00
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              <div
                className="h-1.5 overflow-hidden rounded-full bg-muted"
                role="presentation"
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(p.total / max) * 100}%`,
                    backgroundColor: "var(--chart-entry)",
                  }}
                />
              </div>
            </TableCell>
            <TableCell className="pr-4 text-right font-medium tabular-nums">
              {p.total}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
