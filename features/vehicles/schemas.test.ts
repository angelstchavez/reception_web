import { describe, expect, it } from "vitest";

import { vehicleSchema } from "./schemas";

describe("vehicleSchema", () => {
  it("requires photo_key on create shape", () => {
    const result = vehicleSchema.safeParse({
      plate: "ABC123",
      vehicle_type: "automovil",
      brand: "Toyota",
      model: "Corolla",
      color: "Rojo",
      photo_key: "",
      owner_id: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid payload", () => {
    const result = vehicleSchema.safeParse({
      plate: "ABC123",
      vehicle_type: "motocicleta",
      brand: "Yamaha",
      model: "FZ",
      color: "Negro",
      photo_key: "uploads/abc.jpg",
      owner_id: "",
    });
    expect(result.success).toBe(true);
  });
});
