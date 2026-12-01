"use client";

import useSWR from "swr";

import { metricsService } from "../services/metrics.service";
import type { DateRange } from "../types";

export function useAccessMetrics(
  range: DateRange,
  { refreshInterval }: { refreshInterval?: number } = {},
) {
  const key = ["metrics/access", range.from, range.to] as const;
  return useSWR(key, () => metricsService.getAccessMetrics(range), {
    keepPreviousData: true,
    revalidateOnFocus: false,
    refreshInterval,
  });
}
