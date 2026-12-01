"use client";

import useSWRMutation from "swr/mutation";
import { useSWRConfig } from "swr";

import type { UserCreate, UserRead } from "@/types";

import { usersService } from "../services/users.service";

export function useCreateUser() {
  const { mutate } = useSWRConfig();

  return useSWRMutation<UserRead, unknown, "users/create", UserCreate>(
    "users/create",
    async (_key, { arg }) => {
      const user = await usersService.create(arg);
      await mutate(
        (key) => Array.isArray(key) && key[0] === "users",
        undefined,
        { revalidate: true },
      );
      return user;
    },
  );
}
