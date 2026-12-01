import { apiClient } from "@/lib/api/client";
import type { VehicleAccessEventRead } from "@/types";

// Solo consulta: el escaneo ANPR y la verificación manual son flujos operativos de la app móvil.
export const vehicleAccessService = {
  list(params: { user_id?: string; limit?: number; offset?: number } = {}): Promise<VehicleAccessEventRead[]> {
    return apiClient.get<VehicleAccessEventRead[]>("/vehicle-access", { params });
  },
};
