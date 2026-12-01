import { apiClient } from "@/lib/api/client";
import type { Role, UserCreate, UserRead } from "@/types";

import type { UserListParams } from "../types";

export const usersService = {
  list({ role, limit, offset }: UserListParams): Promise<UserRead[]> {
    return apiClient.get<UserRead[]>("/users", {
      params: { role, limit, offset },
    });
  },

  create(payload: UserCreate): Promise<UserRead> {
    return apiClient.post<UserRead>("/users", payload);
  },
};

// (re-export por si algún componente necesita el tipo Role en el futuro)
export type { Role };
