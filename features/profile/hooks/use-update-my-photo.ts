"use client";

import useSWRMutation from "swr/mutation";
import { useSWRConfig } from "swr";

import type { UserPhotoUpdate } from "@/types";
import { profileService } from "../services/profile.service";

export function useUpdateMyPhoto() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("profile/photo", async (_k, { arg }: { arg: UserPhotoUpdate }) => {
    const user = await profileService.updateMyPhoto(arg);
    await mutate("auth/me", user, { revalidate: false });
    return user;
  });
}
