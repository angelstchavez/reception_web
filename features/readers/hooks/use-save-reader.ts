"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { ReaderCreate, ReaderUpdate } from "@/types";

import { readersService } from "../services/readers.service";

export function useSaveReader(id?: string) {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(
    id ? ["readers/update", id] : "readers/create",
    async (_key: unknown, { arg }: { arg: ReaderCreate | ReaderUpdate }) =>
      id
        ? readersService.update(id, arg as ReaderUpdate)
        : readersService.create(arg as ReaderCreate),
  );

  return {
    ...mutation,
    async trigger(arg: ReaderCreate | ReaderUpdate) {
      const result = await mutation.trigger(arg);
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
  };
}