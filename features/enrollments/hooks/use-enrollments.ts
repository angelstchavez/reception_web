"use client";

import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import type { QueryParams } from "@/lib/api/query";
import type { EnrollmentCreate } from "@/types";
import { enrollmentsService } from "../services/enrollments.service";

export function useEnrollments(params: QueryParams = {}) {
  return useSWR(["enrollments", params], () => enrollmentsService.list(params), { keepPreviousData: true, revalidateOnFocus: false });
}
export function useCreateEnrollment() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("enrollments/create", async (_k, { arg }: { arg: EnrollmentCreate }) => {
    const res = await enrollmentsService.create(arg);
    await mutate((k) => Array.isArray(k) && k[0] === "enrollments", undefined, { revalidate: true });
    return res;
  });
}
export function useDeactivateEnrollment() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("enrollments/deactivate", async (_k, { arg }: { arg: string }) => {
    const res = await enrollmentsService.deactivate(arg);
    await mutate((k) => Array.isArray(k) && k[0] === "enrollments", undefined, { revalidate: true });
    return res;
  });
}
