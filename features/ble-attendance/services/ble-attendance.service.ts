import { apiClient } from "@/lib/api/client";
import type { QueryParams } from "@/lib/api/query";
import type { BleAttendanceListCreate, BleAttendanceListDetail, BleAttendanceListSummary, BleAttendanceListUpdate, BleAttendanceStudentCreate } from "@/types";

export const bleAttendanceService = {
  list: (params: QueryParams = {}) => apiClient.get<BleAttendanceListSummary[]>("/ble-attendance/lists", { params }),
  get: (id: string) => apiClient.get<BleAttendanceListDetail>(`/ble-attendance/lists/${id}`),
  create: (payload: BleAttendanceListCreate) => apiClient.post<BleAttendanceListDetail>("/ble-attendance/lists", payload),
  update: (id: string, payload: BleAttendanceListUpdate) => apiClient.patch<BleAttendanceListDetail>(`/ble-attendance/lists/${id}`, payload),
  addStudent: (listId: string, payload: BleAttendanceStudentCreate) => apiClient.post<BleAttendanceListDetail>(`/ble-attendance/lists/${listId}/students`, payload),
};
