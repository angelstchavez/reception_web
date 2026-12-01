"use client";

import useSWR from "swr";

import { accessEventsService } from "../services/access-events.service";

export function useRecentEvents(limit = 10) {
  return useSWR(
    ["access-events/recent", limit],
    () => accessEventsService.list({ limit, offset: 0 }),
    { refreshInterval: 30_000, dedupingInterval: 15_000, revalidateOnFocus: false },
  );
}
