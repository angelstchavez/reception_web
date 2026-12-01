"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { readersService } from "../services/readers.service";

export function useToggleReader() {
  const { mutate } = useSWRConfig();
  return useSWRMutation(
    "readers/toggle",
    async (_key, { arg }: { arg: { id: string; active: boolean } }) => {
      const result = arg.active
        ? await readersService.activate(arg.id)
        : await readersService.deactivate(arg.id);
      await Promise.all([
        mutate((key) => Array.isArray(key) && key[0] === "readers", undefined, {
          revalidate: true,
        }),
        mutate("events/directory", undefined, { revalidate: true }),
        mutate((key) => Array.isArray(key) && key[0] === "access-points", undefined, {
          revalidate: true,
        }),
      ]);
      return result;
    },
  );
}