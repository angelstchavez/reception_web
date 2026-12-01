"use client";

import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import type { QueryParams } from "@/lib/api/query";
import type { BleAttendanceListCreate, BleAttendanceListUpdate, BleAttendanceStudentCreate } from "@/types";
import { bleAttendanceService } from "../services/ble-attendance.service";

export function useBleLists(params: QueryParams = {}) {
  return useSWR(["ble-lists", params], () => bleAttendanceService.list(params), { keepPreviousData: true, revalidateOnFocus: false });
}
export function useBleListDetail(id: string | null) {
  return useSWR(id ? ["ble-list", id] : null, () => bleAttendanceService.get(id!), { revalidateOnFocus: false });
}
export function useCreateBleList() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("ble/create", async (_k, { arg }: { arg: BleAttendanceListCreate }) => {
    const res = await bleAttendanceService.create(arg);
    await mutate((k) => Array.isArray(k) && k[0] === "ble-lists", undefined, { revalidate: true });
    return res;
  });
}
export function useUpdateBleList(id: string) {
  const { mutate } = useSWRConfig();
  return useSWRMutation(["ble/update", id], async (_k, { arg }: { arg: BleAttendanceListUpdate }) => {
    const res = await bleAttendanceService.update(id, arg);
    await mutate((k) => Array.isArray(k) && (k[0] === "ble-lists" || k[0] === "ble-list"), undefined, { revalidate: true });
    return res;
  });
}
export function useAddBleStudent(listId: string) {
  const { mutate } = useSWRConfig();
  return useSWRMutation(["ble/add-student", listId], async (_k, { arg }: { arg: BleAttendanceStudentCreate }) => {
    const res = await bleAttendanceService.addStudent(listId, arg);
    await mutate(["ble-list", listId], res, { revalidate: false });
    await mutate((k) => Array.isArray(k) && k[0] === "ble-lists", undefined, { revalidate: true });
    return res;
  });
}
