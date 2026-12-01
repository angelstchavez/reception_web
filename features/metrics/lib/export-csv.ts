// features/metrics/lib/export-csv.ts
import { ROLE_LABEL } from "@/lib/constants/roles";
import { describeReason } from "@/lib/labels/denial-reasons";
import { formatDateTime, formatDay } from "@/lib/format/date";
import { formatInt, formatMinutes } from "@/lib/format/number";
import type { AccessMetrics } from "@/types";

import {
  normalizeDays,
  normalizeDenials,
  normalizePoints,
  normalizeRoles,
  sumHours,
  topHours,
} from "./normalize";
import { fillHours } from "./normalize";
import type { DateRange } from "../types";

function escape(v: string | number | null | undefined): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function row(...cells: Array<string | number | null | undefined>): string {
  return cells.map(escape).join(",");
}

function section(title: string, headers: string[], rows: string[]): string {
  if (rows.length === 0) return "";
  return [`# ${title}`, headers.join(","), ...rows, ""].join("\n");
}

export type CsvSectionKey =
  | "summary"
  | "hourly"
  | "peaks"
  | "daily"
  | "points"
  | "roles"
  | "denials";

export type CsvBundle = {
  full: string;
  bySection: Record<CsvSectionKey, string>;
};

function buildSummary(
  m: AccessMetrics,
  hours: ReturnType<typeof fillHours>,
): string[] {
  const entries = sumHours(hours, "entries");
  const exits = sumHours(hours, "exits");
  return [
    row("Personas dentro (ahora)", formatInt(m.people_currently_inside)),
    row("Entradas del rango", formatInt(entries)),
    row("Salidas del rango", formatInt(exits)),
    row("Permanencia promedio", formatMinutes(m.average_stay_minutes)),
    row("Accesos denegados", formatInt(m.denied_access_count)),
  ];
}

export function metricsToCsv(m: AccessMetrics, range: DateRange): CsvBundle {
  const hours = fillHours(m.entries_by_hour, m.exits_by_hour);
  const days = normalizeDays(m.entries_by_day);
  const roles = normalizeRoles(m.distribution_by_role);
  const points = normalizePoints(m.access_by_point);
  const denials = normalizeDenials(m.denied_reasons);
  const peaks = topHours(hours, 5);

  const bySection: CsvBundle["bySection"] = {
    summary: section(
      "Resumen del período",
      ["Métrica", "Valor"],
      buildSummary(m, hours),
    ),
    hourly: section(
      "Entradas y salidas por hora",
      ["Hora", "Entradas", "Salidas"],
      hours.map((p) =>
        row(`${String(p.hour).padStart(2, "0")}:00`, p.entries, p.exits),
      ),
    ),
    peaks: section(
      "Picos de demanda (top 5 horas)",
      ["Hora", "Total"],
      peaks.map((p) => row(`${String(p.hour).padStart(2, "0")}:00`, p.total)),
    ),
    daily: section(
      "Entradas por día",
      ["Día", "Entradas"],
      days.map((d) => row(d.day, d.entries)),
    ),
    points: section(
      "Accesos por punto",
      ["Punto de acceso", "Accesos"],
      points.map((p) => row(p.name, p.count)),
    ),
    roles: section(
      "Distribución por tipo de usuario",
      ["Rol", "Personas"],
      roles.map((r) => row(ROLE_LABEL[r.role] ?? r.role, r.count)),
    ),
    denials: (() => {
      const total = denials.reduce((a, p) => a + p.count, 0);
      return section(
        "Accesos rechazados y motivos",
        ["Motivo", "Cantidad", "Porcentaje"],
        denials.map((d) =>
          row(
            describeReason(d.reason),
            d.count,
            total > 0 ? `${((d.count / total) * 100).toFixed(1)}%` : "0.0%",
          ),
        ),
      );
    })(),
  };

  const header = [
    row("Reporte de accesos"),
    row("Desde", formatDay(range.from)),
    row("Hasta", formatDay(range.to)),
    row("Generado", formatDateTime(new Date())),
    "",
  ].join("\n");

  const full = [
    header,
    bySection.summary,
    bySection.hourly,
    bySection.peaks,
    bySection.daily,
    bySection.points,
    bySection.roles,
    bySection.denials,
  ]
    .filter(Boolean)
    .join("\n");

  return { full, bySection };
}

export function downloadCsv(filename: string, csv: string): void {
  // BOM UTF-8 para que Excel respete tildes y ñ
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
