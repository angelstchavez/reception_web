import type { ReaderOperationType, ReaderStatus } from "@/types";

export const READER_STATUS_OPTIONS: { value: ReaderStatus; label: string }[] = [
  { value: "active", label: "Activo" },
  { value: "inactive", label: "Inactivo" },
  { value: "maintenance", label: "En mantenimiento" },
];

export const READER_OPERATION_OPTIONS: {
  value: ReaderOperationType;
  label: string;
}[] = [
  { value: "entrada", label: "Entrada" },
  { value: "salida", label: "Salida" },
  { value: "asistencia", label: "Asistencia" },
  { value: "vehicular", label: "Vehicular" },
];