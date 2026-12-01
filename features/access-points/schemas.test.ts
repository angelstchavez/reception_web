import { describe, expect, it } from "vitest";

import { accessPointSchema } from "./schemas";

describe("accessPointSchema", () => {
  it("accepts valid access point", () => {
    const result = accessPointSchema.safeParse({
      name: "Entrada Principal",
      location: "Bloque A",
      point_type: "peatonal",
      entry_reader_id: "550e8400-e29b-41d4-a716-446655440000",
      exit_reader_id: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing required fields", () => {
    const result = accessPointSchema.safeParse({
      name: "",
      location: "",
      point_type: "peatonal",
    });
    expect(result.success).toBe(false);
  });
});
