import { z } from "zod";

export const createVisitorSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre completo")
    .max(120, "Máximo 120 caracteres"),
  email: z
    .string()
    .trim()
    .min(1, "Ingresa el correo")
    .email("Correo inválido")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[A-Za-z]/, "Debe incluir al menos una letra")
    .regex(/\d/, "Debe incluir al menos un dígito"),
  access_expires_at: z
    .string()
    .min(1, "Ingresa la fecha de vencimiento")
    .refine((value) => {
      const date = new Date(value);
      return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
    }, "La fecha de vencimiento debe estar en el futuro"),
});

export type CreateVisitorInput = z.input<typeof createVisitorSchema>;
export type CreateVisitorOutput = z.output<typeof createVisitorSchema>;
