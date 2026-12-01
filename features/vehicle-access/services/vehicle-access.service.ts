import { apiClient } from "@/lib/api/client";
import type {
  VehicleAccessEventRead,
  VehicleManualCheckDetail,
  VehicleManualCheckRequest,
} from "@/types";

export const vehicleAccessService = {
  list(params: { user_id?: string; limit?: number; offset?: number } = {}): Promise<VehicleAccessEventRead[]> {
    return apiClient.get<VehicleAccessEventRead[]>("/vehicle-access", { params });
  },
  anprScan(file: File, accessPointId: string): Promise<VehicleAccessEventRead> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("access_point_id", accessPointId);
    return apiClient.upload<VehicleAccessEventRead>("/vehicle-access/anpr/scan", formData);
  },
  lookup(plate: string): Promise<VehicleManualCheckDetail> {
    return apiClient.get<VehicleManualCheckDetail>(`/vehicle-access/manual-check/${encodeURIComponent(plate)}`);
  },
  confirm(payload: VehicleManualCheckRequest): Promise<VehicleAccessEventRead> {
    return apiClient.post<VehicleAccessEventRead>("/vehicle-access/manual-check", payload);
  },
};
