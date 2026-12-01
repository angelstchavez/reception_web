import { z } from "zod";

export const accessPointSchema = z.object({
  name: z.string().trim().min(1, "Ingresa el nombre"),
  location: z.string().trim().min(1, "Ingresa la ubicación"),
  point_type: z.enum(["peatonal", "vehicular"]),
  entry_reader_id: z.string().uuid().optional().or(z.literal("")).or(z.null()),
  exit_reader_id: z.string().uuid().optional().or(z.literal("")).or(z.null()),
});

export type AccessPointInput = z.infer<typeof accessPointSchema>;