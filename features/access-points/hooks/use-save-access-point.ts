"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { AccessPointCreate, AccessPointUpdate } from "@/types";

import { accessPointsService } from "../services/access-points.service";

export function useSaveAccessPoint(id?: string) {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(
    id ? ["access-points/update", id] : "access-points/create",
    async (_key: unknown, { arg }: { arg: AccessPointCreate | AccessPointUpdate }) =>
      id
        ? accessPointsService.update(id, arg as AccessPointUpdate)
        : accessPointsService.create(arg as AccessPointCreate),
  );

  return {
    ...mutation,
    async trigger(arg: AccessPointCreate | AccessPointUpdate) {
      const result = await mutation.trigger(arg);
      await Promise.all([
        mutate((key) => Array.isArray(key) && key[0] === "access-points", undefined, {
          revalidate: true,
        }),
        mutate("events/directory", undefined, { revalidate: true }),
      ]);
      return result;
    },
  };
}