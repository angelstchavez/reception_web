"use client";

import useSWR from "swr";

import type { QueryParams } from "@/lib/api/query";

import { bleAttendanceService } from "../services/ble-attendance.service";

export function useBleLists(params: QueryParams = {}) {
  return useSWR(["ble-lists", params], () => bleAttendanceService.list(params), { keepPreviousData: true, revalidateOnFocus: false });
}

export function useBleListDetail(id: string | null) {
  return useSWR(id ? ["ble-list", id] : null, () => bleAttendanceService.get(id!), { revalidateOnFocus: false });
}
