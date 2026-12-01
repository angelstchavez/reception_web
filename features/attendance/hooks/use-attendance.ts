"use client";

import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import type { QueryParams } from "@/lib/api/query";
import { attendanceService } from "../services/attendance.service";

export function useClassAttendance(params: QueryParams = {}) {
  return useSWR(["class-attendance", params], () => attendanceService.listEvents(params), { keepPreviousData: true, revalidateOnFocus: false });
}
export function useAttendanceAlerts(params: QueryParams = {}) {
  return useSWR(["attendance-alerts", params], () => attendanceService.listAlerts(params), { keepPreviousData: true, revalidateOnFocus: false });
}
export function useCloseSession() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("attendance/close-session", async (_k, { arg }: { arg: string }) => {
    const res = await attendanceService.closeSession(arg);
    await mutate((k) => Array.isArray(k) && (k[0] === "class-attendance" || k[0] === "attendance-alerts"), undefined, { revalidate: true });
    return res;
  });
}
