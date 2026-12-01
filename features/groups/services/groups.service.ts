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
  createBlock: (groupId: string, payload: ScheduleBlockCreate) => apiClient.post<ScheduleBlockRead>(`/groups/${groupId}/schedule-blocks`, payload),
  updateBlock: (groupId: string, blockId: string, payload: ScheduleBlockUpdate) => apiClient.patch<ScheduleBlockRead>(`/groups/${groupId}/schedule-blocks/${blockId}`, payload),
  deleteBlock: (groupId: string, blockId: string) => apiClient.delete<void>(`/groups/${groupId}/schedule-blocks/${blockId}`),
};
