import type {
  VehicleAccessDirection,
  VehicleAccessResult,
  VehicleIdentificationMethod,
} from "@/types";

export const VEHICLE_DIRECTION_LABEL: Record<"entrada" | "salida", string> = {
  entrada: "Entrada",
  salida: "Salida",
};

export const VEHICLE_RESULT_LABEL: Record<VehicleAccessResult, string> = {
  granted: "Concedido",
  denied: "Denegado",
};

export const VEHICLE_METHOD_LABEL: Record<VehicleIdentificationMethod, string> = {
  credential_and_plate: "Credencial + placa",
  anpr: "Lectura de placa (ANPR)",
  manual_visual_check: "Verificación manual",
};

export function directionLabel(v: VehicleAccessDirection | null | undefined): string {
  if (v === "entrada" || v === "salida") return VEHICLE_DIRECTION_LABEL[v];
  return "—";
}
