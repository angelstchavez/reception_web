"use client";

import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { QueryParams } from "@/lib/api/query";
import type { GroupCreate, GroupUpdate } from "@/types";
import { groupsService } from "../services/groups.service";

export function useGroups(params: QueryParams = {}) {
  return useSWR(["groups", params], () => groupsService.list(params), { keepPreviousData: true, revalidateOnFocus: false });
}
export function useSaveGroup(id?: string) {
  const { mutate } = useSWRConfig();
  return useSWRMutation(id ? ["groups", "update", id] : ["groups", "create"], async (_k: unknown, { arg }: { arg: GroupCreate | GroupUpdate }) => {
    const res = id ? await groupsService.update(id, arg as GroupUpdate) : await groupsService.create(arg as GroupCreate);
    await mutate((k) => Array.isArray(k) && k[0] === "groups", undefined, { revalidate: true });
    return res;
  });
}
export function useToggleGroup() {
  const { mutate } = useSWRConfig();
  return useSWRMutation(["groups", "toggle"], async (_k, { arg }: { arg: { id: string; active: boolean } }) => {
    const res = arg.active ? await groupsService.activate(arg.id) : await groupsService.deactivate(arg.id);
    await mutate((k) => Array.isArray(k) && k[0] === "groups", undefined, { revalidate: true });
    return res;
  });
}
