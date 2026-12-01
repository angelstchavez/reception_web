"use client";

import useSWR from "swr";
import { vehiclesService } from "../services/vehicles.service";

export function useVehicles(params?: { owner_id?: string; limit?: number; offset?: number }) {
  const { owner_id, limit = 50, offset = 0 } = params ?? {};
  return useSWR(
    ["vehicles", { owner_id: owner_id ?? null, limit, offset }],
    () => vehiclesService.list({ owner_id, limit, offset }),
    { keepPreviousData: true, revalidateOnFocus: false },
  );
}