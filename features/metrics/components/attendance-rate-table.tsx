import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPercent } from "@/lib/format/number";

import type { RateRow } from "../types";

export function AttendanceRateTable({
  rows,
  labelHeader,
  emptyMessage = "Sin datos para el rango seleccionado.",
}: {
  rows: RateRow[];
  labelHeader: string;
  emptyMessage?: string;
}) {
  if (!rows.length) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-4">{labelHeader}</TableHead>
          <TableHead className="text-right">Presentes</TableHead>
          <TableHead className="text-right">Matriculados</TableHead>
          <TableHead className="pr-4 text-right">Tasa</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="pl-4 font-medium">{row.label}</TableCell>
            <TableCell className="text-right tabular-nums">{row.present}</TableCell>
            <TableCell className="text-right tabular-nums">{row.enrolled}</TableCell>
            <TableCell className="pr-4 text-right tabular-nums">{formatPercent(row.rate)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
