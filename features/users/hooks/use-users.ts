"use client";

import useSWR from "swr";

import { usersService } from "../services/users.service";
import type { UserListParams } from "../types";

export function useUsers({ role, limit, offset }: UserListParams) {
  const key = ["users", { role: role ?? null, limit, offset }] as const;

  return useSWR(key, () => usersService.list({ role, limit, offset }), {
    keepPreviousData: true,
    revalidateOnFocus: false,
  });
}
