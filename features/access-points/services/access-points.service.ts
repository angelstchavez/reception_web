import { apiClient } from "@/lib/api/client";
import type {
  AccessPointCreate,
  AccessPointRead,
  AccessPointUpdate,
} from "@/types";

export const accessPointsService = {
  list({
    limit = 200,
    offset = 0,
    is_active,
  }: {
    limit?: number;
    offset?: number;
    is_active?: boolean;
  } = {}): Promise<AccessPointRead[]> {
    return apiClient.get<AccessPointRead[]>("/access-points", {
      params: { limit, offset, is_active },
    });
  },
  get(id: string): Promise<AccessPointRead> {
    return apiClient.get<AccessPointRead>(`/access-points/${id}`);
  },
  create(payload: AccessPointCreate): Promise<AccessPointRead> {
    return apiClient.post<AccessPointRead>("/access-points", payload);
  },
  update(id: string, payload: AccessPointUpdate): Promise<AccessPointRead> {
    return apiClient.patch<AccessPointRead>(`/access-points/${id}`, payload);
  },
  activate(id: string): Promise<AccessPointRead> {
    return apiClient.post<AccessPointRead>(`/access-points/${id}/activate`);
  },
  deactivate(id: string): Promise<AccessPointRead> {
    return apiClient.post<AccessPointRead>(`/access-points/${id}/deactivate`);
  },
};
