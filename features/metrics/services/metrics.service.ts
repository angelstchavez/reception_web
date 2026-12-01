import { apiClient } from "@/lib/api/client";
import type { AccessMetrics } from "@/types";

import type { DateRange } from "../types";

export const metricsService = {
  getAccessMetrics({ from, to }: DateRange): Promise<AccessMetrics> {
    return apiClient.get<AccessMetrics>("/metrics/access", {
      params: { date_from: from, date_to: to },
    });
  },
};
