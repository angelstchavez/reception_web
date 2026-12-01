import { ApiError } from "@/lib/api/errors";
import { apiClient } from "@/lib/api/client";
import type { CardCredentialRead } from "@/types";

export const credentialsService = {
  /** Credencial vigente del usuario; `null` si no tiene ninguna (el backend responde 404). */
  async getLiveForUser(userId: string): Promise<CardCredentialRead | null> {
    try {
      return await apiClient.get<CardCredentialRead>(`/users/${userId}/card-credential`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
  block: (credentialId: string) =>
    apiClient.post<CardCredentialRead>(`/card-credentials/${credentialId}/block`),
  revoke: (credentialId: string) =>
    apiClient.post<CardCredentialRead>(`/card-credentials/${credentialId}/revoke`),
};
