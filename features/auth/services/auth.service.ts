import { apiClient } from "@/lib/api/client";
import type { UserRead } from "@/types";

export const authService = {
  async login(email: string, password: string): Promise<UserRead> {
    await apiClient.post("/auth/login", { email, password });
    return apiClient.get<UserRead>("/auth/me");
  },
  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },
  async me(): Promise<UserRead> {
    return apiClient.get<UserRead>("/auth/me");
  },
  async refresh(): Promise<void> {
    await apiClient.post("/auth/refresh");
  },
};
