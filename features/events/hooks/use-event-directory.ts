"use client";

import useSWR from "swr";

import { apiClient } from "@/lib/api/client";
import type { AccessPointRead, UserRead } from "@/types";

import { accessPointsService } from "@/features/access-points/services/access-points.service";

const KEY = "events/directory";

async function fetchDirectory(): Promise<{
  users: Map<string, UserRead>;
  accessPoints: Map<string, AccessPointRead>;
}> {
  const [usersRes, apsRes] = await Promise.allSettled([
    apiClient.get<UserRead[]>("/users", { params: { limit: 200, offset: 0 } }),
    accessPointsService.list({ limit: 200, offset: 0 }),
  ]);

  const users = usersRes.status === "fulfilled" ? usersRes.value : [];
  const aps = apsRes.status === "fulfilled" ? apsRes.value : [];

  return {
    users: new Map(users.map((u) => [u.id, u])),
    accessPoints: new Map(aps.map((a) => [a.id, a])),
  };
}

export function useEventDirectory({
  enabled = true,
}: { enabled?: boolean } = {}) {
  return useSWR(enabled ? KEY : null, fetchDirectory, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
}
