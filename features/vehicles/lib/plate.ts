export function normalizePlate(value: string): string {
  return value.trim().replace(/[\s-]/g, "").toUpperCase();
}

export function isReasonablePlate(value: string): boolean {
  const normalized = normalizePlate(value);
  return /^[A-Z0-9]{4,10}$/.test(normalized);
}
