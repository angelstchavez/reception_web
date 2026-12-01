import type {
  AccessPointType,
  ClassAttendanceEventType,
  CredentialStatus,
  DayOfWeek,
  ReaderOperationType,
  ReaderStatus,
  VehicleAccessDirection,
  VehicleAccessResult,
  VehicleIdentificationMethod,
  VehicleType,
} from "@/types";

export const CREDENTIAL_STATUS_LABEL: Record<CredentialStatus, string> = {
  active: "Vigente",
  used_for_entry: "Usada para entrada",
  consumed: "Consumida",
  blocked: "Bloqueada",
  revoked: "Revocada",
};

export const ACCESS_POINT_TYPE_LABEL: Record<AccessPointType, string> = {
  peatonal: "Peatonal",
  vehicular: "Vehicular",
};

export const READER_STATUS_LABEL: Record<ReaderStatus, string> = {
  active: "Activo",
  inactive: "Inactivo",
  maintenance: "En mantenimiento",
};

export const READER_OPERATION_LABEL: Record<ReaderOperationType, string> = {
  entrada: "Entrada",
  salida: "Salida",
  asistencia: "Asistencia",
  vehicular: "Vehicular",
};

export const VEHICLE_TYPE_LABEL: Record<VehicleType, string> = {
  automovil: "Automóvil",
  motocicleta: "Motocicleta",
};

export const VEHICLE_ACCESS_RESULT_LABEL: Record<VehicleAccessResult, string> = {
  granted: "Concedido",
  denied: "Denegado",
};

export const VEHICLE_ACCESS_DIRECTION_LABEL: Record<VehicleAccessDirection, string> = {
  entrada: "Entrada",
  salida: "Salida",
};

export const VEHICLE_IDENTIFICATION_LABEL: Record<VehicleIdentificationMethod, string> = {
  credential_and_plate: "Credencial + placa",
  anpr: "Lectura de placa (cámara)",
  manual_visual_check: "Verificación manual",
};

export const DAY_OF_WEEK_LABEL: Record<DayOfWeek, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
};

export const CLASS_ATTENDANCE_EVENT_LABEL: Record<ClassAttendanceEventType, string> = {
  class_entry: "Entrada a clase",
  class_exit: "Salida de clase",
  class_attendance_denied: "Asistencia denegada",
};

export function describeEnum<T extends string>(
  value: T | null | undefined,
  labels: Partial<Record<T, string>>,
): string {
  if (!value) return "—";
  return labels[value] ?? value;
}