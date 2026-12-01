"use client";

import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { QueryParams } from "@/lib/api/query";
import { groupsService } from "@/features/groups/services/groups.service";

import { attendanceService } from "../services/attendance.service";

export function useClassAttendance(params: QueryParams = {}) {
  return useSWR(["class-attendance", params], () => attendanceService.listEvents(params), { keepPreviousData: true, revalidateOnFocus: false });
}
export function useAttendanceAlerts(params: QueryParams = {}) {
  return useSWR(["attendance-alerts", params], () => attendanceService.listAlerts(params), { keepPreviousData: true, revalidateOnFocus: false });
}
export function useGroupBlocks(groupId: string | null) {
  return useSWR(groupId ? ["group-blocks", groupId] : null, () => groupsService.listBlocks(groupId!, { limit: 100, offset: 0 }), { revalidateOnFocus: false });
}
export function useBlockSessions(blockId: string | null) {
  return useSWR(blockId ? ["block-sessions", blockId] : null, () => attendanceService.listSessions(blockId!, { limit: 50, offset: 0 }), { revalidateOnFocus: false });
}
export function useOpenSession() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("attendance/open-session", async (_k, { arg }: { arg: string }) => {
    const res = await attendanceService.openSession(arg);
    await mutate((k) => Array.isArray(k) && k[0] === "block-sessions", undefined, { revalidate: true });
    return res;
  });
}
export function useCloseSession() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("attendance/close-session", async (_k, { arg }: { arg: string }) => {
    const res = await attendanceService.closeSession(arg);
    await mutate((k) => Array.isArray(k) && (k[0] === "class-attendance" || k[0] === "attendance-alerts" || k[0] === "block-sessions"), undefined, { revalidate: true });
    return res;
  });
}
