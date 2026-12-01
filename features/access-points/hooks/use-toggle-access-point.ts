"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { accessPointsService } from "../services/access-points.service";

export function useToggleAccessPoint() {
  const { mutate } = useSWRConfig();
  return useSWRMutation(
    "access-points/toggle",
    async (_key, { arg }: { arg: { id: string; active: boolean } }) => {
      const result = arg.active
        ? await accessPointsService.activate(arg.id)
        : await accessPointsService.deactivate(arg.id);
      await Promise.all([
        mutate((key) => Array.isArray(key) && key[0] === "access-points", undefined, {
          revalidate: true,
        }),
        mutate("events/directory", undefined, { revalidate: true }),
      ]);
      return result;
    },
  );
}