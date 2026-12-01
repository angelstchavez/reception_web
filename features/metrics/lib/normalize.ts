import type { Role } from "@/types";

import type {
  AccessPointSlice,
  DailyPoint,
  DenialReasonSlice,
  HourlyPoint,
  PeakHour,
  RolePoint,
} from "../types";

export function fillHours(
  entries: ReadonlyArray<{ hour: number; count: number }> | null | undefined,
  exits: ReadonlyArray<{ hour: number; count: number }> | null | undefined,
): HourlyPoint[] {
  const eMap = new Map<number, number>();
  const xMap = new Map<number, number>();
  for (const p of entries ?? []) eMap.set(p.hour, p.count);
  for (const p of exits ?? []) xMap.set(p.hour, p.count);
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    entries: eMap.get(hour) ?? 0,
    exits: xMap.get(hour) ?? 0,
  }));
}

export function sumHours(
  points: HourlyPoint[],
  key: "entries" | "exits",
): number {
  return points.reduce((acc, p) => acc + p[key], 0);
}

export function topHours(points: HourlyPoint[], n = 5): PeakHour[] {
  return [...points]
    .map((p) => ({ hour: p.hour, total: p.entries + p.exits }))
    .sort((a, b) => b.total - a.total)
    .slice(0, n);
}

export function busiestHourLabel(
  busiest: { hour: number } | number | null | undefined,
): string {
  if (busiest === null || busiest === undefined) return "";
  const hour = typeof busiest === "number" ? busiest : busiest.hour;
  return `${String(hour).padStart(2, "0")}:00`;
}

export function normalizeDays(
  days:
    | ReadonlyArray<{ date?: string; day?: string; count: number }>
    | null
    | undefined,
): DailyPoint[] {
  return [...(days ?? [])]
    .map((d) => ({ day: d.day ?? d.date ?? "", entries: d.count ?? 0 }))
    .filter((d) => Boolean(d.day))
    .sort((a, b) => a.day.localeCompare(b.day));
}

export function normalizeRoles(
  dist: ReadonlyArray<{ role: string; count: number }> | null | undefined,
): RolePoint[] {
  return [...(dist ?? [])]
    .map((d) => ({ role: d.role as Role, count: d.count }))
    .sort((a, b) => b.count - a.count);
}

export function normalizePoints(
  points:
    | ReadonlyArray<{
        access_point_id?: string | null;
        access_point_name: string;
        count: number;
      }>
    | null
    | undefined,
): AccessPointSlice[] {
  return (points ?? []).map((p, i) => ({
    key: p.access_point_id ?? `unknown-${i}`,
    name: p.access_point_name?.trim() || "Sin nombre",
    count: p.count,
  }));
}

export function normalizeDenials(
  denials: ReadonlyArray<{ reason: string; count: number }> | null | undefined,
): DenialReasonSlice[] {
  return [...(denials ?? [])].sort((a, b) => b.count - a.count);
}
