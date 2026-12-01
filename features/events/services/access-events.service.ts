import { apiClient } from "@/lib/api/client";
import type { AccessEventRead } from "@/types";

import type { ListParams } from "../types";

export const accessEventsService = {
  list({ limit, offset, user_id }: ListParams): Promise<AccessEventRead[]> {
    return apiClient.get<AccessEventRead[]>("/access-events", {
      params: { limit, offset, user_id },
    });
  },
};
