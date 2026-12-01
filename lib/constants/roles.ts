import type { Role } from "@/types";

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrador",
  coordinador: "Coordinador",
  guard: "Guardia",
  professor: "Profesor",
  student: "Estudiante",
  visitor: "Visitante",
};

export const ROLE_ORDER: readonly Role[] = [
  "admin",
  "coordinador",
  "guard",
  "professor",
  "student",
  "visitor",
];

export const CREATABLE_ROLES: readonly Role[] = [
  "admin",
  "coordinador",
  "guard",
  "professor",
  "student",
];
