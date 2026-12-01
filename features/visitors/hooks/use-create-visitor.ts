"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { VisitorCreate } from "@/types";

import { visitorsService } from "../services/visitors.service";

async function createVisitor(_key: string, { arg }: { arg: VisitorCreate }) {
  return visitorsService.create(arg);
}

export function useCreateVisitor() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation("visitors/create", createVisitor);

  return {
    ...mutation,
    async trigger(arg: VisitorCreate) {
      const result = await mutation.trigger(arg);
      await mutate(
        (key) => Array.isArray(key) && key[0] === "users",
        undefined,
        { revalidate: true },
      );
      return result;
    },
  };
}
