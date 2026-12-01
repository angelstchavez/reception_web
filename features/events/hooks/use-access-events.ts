"use client";

import useSWR from "swr";

import { accessEventsService } from "../services/access-events.service";
import type { ListParams } from "../types";

export function useAccessEvents({ limit, offset, user_id }: ListParams) {
  const key = [
    "access-events",
    { limit, offset, user_id: user_id ?? null },
  ] as const;
  return useSWR(
    key,
    () => accessEventsService.list({ limit, offset, user_id }),
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
    },
  );
}
