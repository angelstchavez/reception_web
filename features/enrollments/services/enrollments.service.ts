import { apiClient } from "@/lib/api/client";
import type { QueryParams } from "@/lib/api/query";
import type { EnrollmentCreate, EnrollmentRead } from "@/types";

export const enrollmentsService = {
  list: (params: QueryParams = {}) => apiClient.get<EnrollmentRead[]>("/enrollments", { params }),
  create: (payload: EnrollmentCreate) => apiClient.post<EnrollmentRead>("/enrollments", payload),
  deactivate: (id: string) => apiClient.post<EnrollmentRead>(`/enrollments/${id}/deactivate`),
};
