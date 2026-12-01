import { apiClient } from "@/lib/api/client";
import type { AccessPointRead } from "@/types";

export const accessPointsService = {
  list({
    limit = 200,
    offset = 0,
  }: { limit?: number; offset?: number } = {}): Promise<AccessPointRead[]> {
    return apiClient.get<AccessPointRead[]>("/access-points", {
      params: { limit, offset },
    });
  },
};
