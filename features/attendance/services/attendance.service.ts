import { apiClient } from "@/lib/api/client";
import type { QueryParams } from "@/lib/api/query";
import type { AttendanceAlertRead, ClassAttendanceEventRead, ClassSessionRead } from "@/types";

export const attendanceService = {
  listEvents: (params: QueryParams = {}) =>
    apiClient.get<ClassAttendanceEventRead[]>("/class-attendance", { params }),
  listAlerts: (params: QueryParams = {}) =>
    apiClient.get<AttendanceAlertRead[]>("/attendance-alerts", { params }),
  listSessions: (blockId: string, params: QueryParams = {}) =>
    apiClient.get<ClassSessionRead[]>(`/schedule-blocks/${blockId}/attendance-sessions`, { params }),
  openSession: (blockId: string) =>
    apiClient.post<ClassSessionRead>(`/schedule-blocks/${blockId}/attendance-sessions/open`),
  closeSession: (sessionId: string) =>
    apiClient.post<ClassSessionRead>(`/attendance-sessions/${sessionId}/close`),
};
