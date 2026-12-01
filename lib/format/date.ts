export const TZ = "America/Bogota";
export const LOCALE = "es-CO";

function asDate(d: string | Date): Date {
  return typeof d === "string" ? new Date(d) : d;
}

export function formatDateTime(d: string | Date): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TZ,
    dateStyle: "short",
    timeStyle: "short",
  }).format(asDate(d));
}

export function formatDay(d: string | Date): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TZ,
    dateStyle: "medium",
  }).format(asDate(d));
}

export function toApiDate(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const map: Record<string, string> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = p.value;
  return `${map.year}-${map.month}-${map.day}`;
}
