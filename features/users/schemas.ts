import { z } from "zod";

const CREATABLE_ROLE_VALUES = [
  "admin",
  "coordinador",
  "guard",
  "professor",
  "student",
] as const;

export const createUserSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre completo")
    .max(120, "Máximo 120 caracteres"),
  email: z.string().trim().min(1, "Ingresa el correo").email("Correo inválido"),
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[A-Za-z]/, "Debe incluir al menos una letra")
    .regex(/\d/, "Debe incluir al menos un dígito"),
  role: z.enum(CREATABLE_ROLE_VALUES),
  institutional_id: z
    .string()
    .trim()
    .max(50, "Máximo 50 caracteres")
    .optional()
    .or(z.literal("")),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
