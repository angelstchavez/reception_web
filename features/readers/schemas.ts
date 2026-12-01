import { z } from "zod";

export const readerSchema = z.object({
  identifier: z.string().trim().min(1, "Ingresa el identificador"),
  device_type: z.string().trim().min(1, "Ingresa el tipo de dispositivo"),
  manufacturer: z.string().trim().min(1, "Ingresa el fabricante"),
  model: z.string().trim().min(1, "Ingresa el modelo"),
  location: z.string().trim().min(1, "Ingresa la ubicación"),
  status: z.enum(["active", "inactive", "maintenance"]),
  logical_address: z.string().trim().min(1, "Ingresa la dirección lógica"),
  physical_address: z.string().trim().optional().or(z.literal("")),
  communication_protocol: z
    .string()
    .trim()
    .min(1, "Ingresa el protocolo de comunicación"),
  operation_type: z.enum(["entrada", "salida", "asistencia", "vehicular"]),
});

export type ReaderInput = z.infer<typeof readerSchema>;