import { apiClient } from "@/lib/api/client";
import type { QueryParams } from "@/lib/api/query";
import type { GroupCreate, GroupRead, GroupUpdate, ScheduleBlockCreate, ScheduleBlockRead, ScheduleBlockUpdate } from "@/types";

export const groupsService = {
  list: (params: QueryParams = {}) => apiClient.get<GroupRead[]>("/groups", { params }),
  get: (id: string) => apiClient.get<GroupRead>(`/groups/${id}`),
  create: (payload: GroupCreate) => apiClient.post<GroupRead>("/groups", payload),
  update: (id: string, payload: GroupUpdate) => apiClient.patch<GroupRead>(`/groups/${id}`, payload),
  activate: (id: string) => apiClient.post<GroupRead>(`/groups/${id}/activate`),
  deactivate: (id: string) => apiClient.post<GroupRead>(`/groups/${id}/deactivate`),
  listBlocks: (groupId: string, params: QueryParams = {}) => apiClient.get<ScheduleBlockRead[]>(`/groups/${groupId}/schedule-blocks`, { params }),
  createBlock: (groupId: string, payload: ScheduleBlockCreate) => apiClient.post<ScheduleBlockRead>(`/groups/${groupId}/schedule-blocks`, payload),
  // El backend actualiza y activa/desactiva un bloque por su propio id; no existe DELETE.
  updateBlock: (blockId: string, payload: ScheduleBlockUpdate) => apiClient.patch<ScheduleBlockRead>(`/schedule-blocks/${blockId}`, payload),
  activateBlock: (blockId: string) => apiClient.post<ScheduleBlockRead>(`/schedule-blocks/${blockId}/activate`),
  deactivateBlock: (blockId: string) => apiClient.post<ScheduleBlockRead>(`/schedule-blocks/${blockId}/deactivate`),
};
