import { apiClient } from "@/lib/api/client";
import type { QueryParams } from "@/lib/api/query";
import type { BleAttendanceListDetail, BleAttendanceListSummary } from "@/types";

// Solo lectura: las listas BLE las crea y gestiona el profesor desde la app móvil.
export const bleAttendanceService = {
  list: (params: QueryParams = {}) => apiClient.get<BleAttendanceListSummary[]>("/ble-attendance/lists", { params }),
  get: (id: string) => apiClient.get<BleAttendanceListDetail>(`/ble-attendance/lists/${id}`),
};
