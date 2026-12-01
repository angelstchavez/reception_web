import { z } from "zod";

export const vehicleSchema = z.object({
  plate: z.string().trim().min(1, "Ingresa la placa").max(20, "Máximo 20 caracteres"),
  vehicle_type: z.enum(["automovil", "motocicleta"]),
  brand: z.string().trim().min(1, "Ingresa la marca"),
  model: z.string().trim().min(1, "Ingresa el modelo"),
  color: z.string().trim().min(1, "Ingresa el color"),
  photo_key: z.string().trim().min(1, "Debes subir una foto del vehículo"),
  owner_id: z.string().uuid().optional().or(z.literal("")),
});

export type VehicleInput = z.infer<typeof vehicleSchema>;