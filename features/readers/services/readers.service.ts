import { apiClient } from "@/lib/api/client";
import type { ReaderCreate, ReaderRead, ReaderUpdate } from "@/types";

export const readersService = {
  list({
    limit = 200,
    offset = 0,
    is_active,
  }: { limit?: number; offset?: number; is_active?: boolean } = {}): Promise<
    ReaderRead[]
  > {
    return apiClient.get<ReaderRead[]>("/readers", {
      params: { limit, offset, is_active },
    });
  },
  get(id: string): Promise<ReaderRead> {
    return apiClient.get<ReaderRead>(`/readers/${id}`);
  },
  create(payload: ReaderCreate): Promise<ReaderRead> {
    return apiClient.post<ReaderRead>("/readers", payload);
  },
  update(id: string, payload: ReaderUpdate): Promise<ReaderRead> {
    return apiClient.patch<ReaderRead>(`/readers/${id}`, payload);
  },
  activate(id: string): Promise<ReaderRead> {
    return apiClient.post<ReaderRead>(`/readers/${id}/activate`);
  },
  deactivate(id: string): Promise<ReaderRead> {
    return apiClient.post<ReaderRead>(`/readers/${id}/deactivate`);
  },
};