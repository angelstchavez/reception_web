"use client";

import useSWR from "swr";

import { vehicleAccessService } from "../services/vehicle-access.service";

export function useVehicleEvents(params?: { user_id?: string; limit?: number; offset?: number }) {
  const { user_id, limit = 50, offset = 0 } = params ?? {};
  return useSWR(
    ["vehicle-access", { user_id: user_id ?? null, limit, offset }],
    () => vehicleAccessService.list({ user_id, limit, offset }),
    { keepPreviousData: true, revalidateOnFocus: false },
  );
}
