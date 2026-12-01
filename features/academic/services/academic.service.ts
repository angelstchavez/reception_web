import { apiClient } from "@/lib/api/client";
import type { QueryParams } from "@/lib/api/query";
import type {
  AcademicTermCreate, AcademicTermRead, AcademicTermUpdate,
  ClassroomCreate, ClassroomRead, ClassroomUpdate,
  FacultyCreate, FacultyRead, FacultyUpdate,
  ProgramCreate, ProgramRead, ProgramUpdate,
  SubjectCreate, SubjectRead, SubjectUpdate,
} from "@/types";

function crud<TRead, TCreate, TUpdate>(base: string) {
  return {
    list: (params: QueryParams = {}) => apiClient.get<TRead[]>(base, { params }),
    get: (id: string) => apiClient.get<TRead>(`${base}/${id}`),
    create: (payload: TCreate) => apiClient.post<TRead>(base, payload),
    update: (id: string, payload: TUpdate) => apiClient.patch<TRead>(`${base}/${id}`, payload),
    activate: (id: string) => apiClient.post<TRead>(`${base}/${id}/activate`),
    deactivate: (id: string) => apiClient.post<TRead>(`${base}/${id}/deactivate`),
  };
}

export const academicTermsService = crud<AcademicTermRead, AcademicTermCreate, AcademicTermUpdate>("/academic-terms");
export const facultiesService = crud<FacultyRead, FacultyCreate, FacultyUpdate>("/faculties");
export const programsService = crud<ProgramRead, ProgramCreate, ProgramUpdate>("/programs");
export const subjectsService = crud<SubjectRead, SubjectCreate, SubjectUpdate>("/subjects");
export const classroomsService = crud<ClassroomRead, ClassroomCreate, ClassroomUpdate>("/classrooms");
