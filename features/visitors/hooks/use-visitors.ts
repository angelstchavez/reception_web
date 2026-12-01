"use client";

import useSWR from "swr";

import { usersService } from "@/features/users/services/users.service";

type VisitorsParams = {
  limit: number;
  offset: number;
};

export function useVisitors({ limit, offset }: VisitorsParams) {
  const key = ["users", { role: "visitor", limit, offset }] as const;
  return useSWR(
    key,
    () => usersService.list({ role: "visitor", limit, offset }),
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
    },
  );
}
