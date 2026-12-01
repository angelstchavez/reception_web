import type { ParsedAcademicSubject } from "@/lib/pdf/parse-professor-schedule";
import type { BleAttendanceListSummary } from "@/types";

export type AcademicRegistrationPayload = {
  email: string;
  password: string;
  full_name: string;
  role: "professor";
  subjects: ParsedAcademicSubject[];
};

export type ProfessorAdminSubject = {
  subject_code: string;
  subject_name: string;
  groups: string[];
};

export type ProfessorAdminDetail = {
  id: string;
  full_name: string;
  email: string;
  role: "professor";
  subjects: ProfessorAdminSubject[];
  attendance_lists: BleAttendanceListSummary[];
};
