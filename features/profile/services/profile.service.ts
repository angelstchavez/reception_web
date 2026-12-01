import { apiClient } from "@/lib/api/client";
import type { UserPhotoUpdate, UserRead } from "@/types";

export const profileService = {
  updateMyPhoto(payload: UserPhotoUpdate): Promise<UserRead> {
    return apiClient.patch<UserRead>("/users/me/photo", payload);
  },
};
