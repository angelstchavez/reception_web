export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly detail?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type FieldErrors = Record<string, string>;

export function getErrorMessage(
  err: unknown,
  fallback = "Ocurrió un error inesperado",
): string {
  if (err instanceof ApiError) return err.message || fallback;
  if (err instanceof Error) return err.message || fallback;
  return fallback;
}

export function toFieldErrors(err: unknown): FieldErrors {
  const out: FieldErrors = {};
  if (!(err instanceof ApiError) || !Array.isArray(err.detail)) return out;

  for (const item of err.detail as Array<{ loc?: unknown[]; msg?: string }>) {
    const loc = Array.isArray(item.loc) ? item.loc : [];
    const field = [...loc].reverse().find((p) => typeof p === "string" && p !== "body");
    if (typeof field === "string" && typeof item.msg === "string") {
      out[field] = item.msg;
    }
  }
  return out;
}