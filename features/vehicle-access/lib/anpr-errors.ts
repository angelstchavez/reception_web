import { ApiError, getErrorMessage } from "@/lib/api/errors";

const KNOWN: Record<string, string> = {
  no_plate_detected: "No se detectó ninguna placa. Acércate y reintenta.",
  low_confidence_read: "La lectura no es confiable. Mejora la iluminación o el ángulo.",
  multiple_plates_detected: "Se detectaron varias placas. Encuadra solo un vehículo.",
  invalid_image: "La imagen no es válida.",
};

function extractDetail(err: ApiError): string | null {
  const detail = err.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    for (const item of detail) {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && "msg" in item && typeof item.msg === "string") return item.msg;
    }
  }
  if (detail && typeof detail === "object" && "detail" in detail) {
    const nested = (detail as { detail?: unknown }).detail;
    if (typeof nested === "string") return nested;
  }
  return null;
}

export function getAnprErrorMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return getErrorMessage(err);
  if (err.status === 422) {
    const detail = extractDetail(err);
    if (detail && KNOWN[detail]) return KNOWN[detail];
    if (detail?.toLowerCase().includes("file") || detail?.toLowerCase().includes("image")) {
      return "Usa JPG, PNG o WebP de hasta 5 MB.";
    }
    return detail ?? "No se pudo procesar la imagen.";
  }
  if (err.status === 404) return "La placa no está registrada o el punto de acceso no existe.";
  if (err.status === 409) return "El punto de acceso o el vehículo están inactivos.";
  if (err.status === 403) return "La cuenta del propietario no puede ingresar.";
  return getErrorMessage(err);
}
