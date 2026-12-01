import { apiClient } from "@/lib/api/client";
import type { UserRead } from "@/types";
import type { AcademicRegistrationPayload } from "../types";

export const professorsService = {
  register(payload: AcademicRegistrationPayload): Promise<UserRead> {
    return apiClient.post<UserRead>("/auth/register-academic", payload);
  },
};
