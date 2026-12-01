import { apiClient } from "@/lib/api/client";
import type { AccessMetrics, AttendanceMetricsRead, VehicleMetricsRead } from "@/types";

import type { DateRange } from "../types";

export const metricsService = {
  getAccessMetrics({ from, to }: DateRange): Promise<AccessMetrics> {
    return apiClient.get<AccessMetrics>("/metrics/access", {
      params: { date_from: from, date_to: to },
    });
  },
  getVehicleMetrics({ from, to }: DateRange): Promise<VehicleMetricsRead> {
    return apiClient.get<VehicleMetricsRead>("/metrics/vehicles", {
      params: { date_from: from, date_to: to },
    });
  },
  getAttendanceMetrics({ from, to }: DateRange): Promise<AttendanceMetricsRead> {
    return apiClient.get<AttendanceMetricsRead>("/metrics/attendance", {
      params: { date_from: from, date_to: to },
    });
  },
};
