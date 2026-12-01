import { formatDay } from "@/lib/format/date";
import { formatPercent } from "@/lib/format/number";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { LowAttendanceSession } from "@/types";

export function LowAttendanceTable({ rows }: { rows: LowAttendanceSession[] }) {
  if (!rows.length) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Sin sesiones con baja asistencia.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-4">Fecha</TableHead>
          <TableHead>Materia</TableHead>
          <TableHead>Grupo</TableHead>
          <TableHead className="pr-4 text-right">Tasa</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={`${row.schedule_block_id}-${row.occurred_on}`}>
            <TableCell className="pl-4 tabular-nums">{formatDay(row.occurred_on)}</TableCell>
            <TableCell>{row.subject_name}</TableCell>
            <TableCell>{row.group_label}</TableCell>
            <TableCell className="pr-4 text-right tabular-nums">{formatPercent(row.attendance_rate)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
