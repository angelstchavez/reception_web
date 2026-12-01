import { apiClient } from "@/lib/api/client";
import type { UserRead, VisitorCreate } from "@/types";

export const visitorsService = {
  create(payload: VisitorCreate): Promise<UserRead> {
    return apiClient.post<UserRead>("/users/visitors", payload);
  },
};
