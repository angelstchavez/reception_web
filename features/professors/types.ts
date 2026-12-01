import type { ParsedAcademicSubject } from "@/lib/pdf/parse-professor-schedule";

export type AcademicRegistrationPayload = {
  email: string;
  password: string;
  full_name: string;
  role: "professor";
  subjects: ParsedAcademicSubject[];
};
