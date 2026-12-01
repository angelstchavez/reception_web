import { apiClient } from "@/lib/api/client";
import type { VehicleCreate, VehicleRead, VehicleUpdate } from "@/types";

export const vehiclesService = {
  list(params: { owner_id?: string; limit?: number; offset?: number } = {}): Promise<VehicleRead[]> {
    return apiClient.get<VehicleRead[]>("/vehicles", { params });
  },
  get(id: string): Promise<VehicleRead> {
    return apiClient.get<VehicleRead>(`/vehicles/${id}`);
  },
  create(payload: VehicleCreate): Promise<VehicleRead> {
    return apiClient.post<VehicleRead>("/vehicles", payload);
  },
  update(id: string, payload: VehicleUpdate): Promise<VehicleRead> {
    return apiClient.patch<VehicleRead>(`/vehicles/${id}`, payload);
  },
  activate(id: string): Promise<VehicleRead> {
    return apiClient.post<VehicleRead>(`/vehicles/${id}/activate`);
  },
  deactivate(id: string): Promise<VehicleRead> {
    return apiClient.post<VehicleRead>(`/vehicles/${id}/deactivate`);
  },
};