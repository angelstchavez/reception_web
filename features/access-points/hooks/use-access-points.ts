"use client";

import useSWR from "swr";

import { accessPointsService } from "../services/access-points.service";

export function useAccessPoints(params?: {
  is_active?: boolean;
  limit?: number;
  offset?: number;
}) {
  const { is_active, limit = 50, offset = 0 } = params ?? {};
  return useSWR(
    ["access-points", { is_active: is_active ?? null, limit, offset }],
    () => accessPointsService.list({ is_active, limit, offset }),
    { keepPreviousData: true, revalidateOnFocus: false },
  );
}
