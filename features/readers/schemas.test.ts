import { describe, expect, it } from "vitest";

import { readerSchema } from "./schemas";

describe("readerSchema", () => {
  it("accepts valid reader", () => {
    const result = readerSchema.safeParse({
      identifier: "RDR-01",
      device_type: "RFID",
      manufacturer: "ACME",
      model: "X1",
      location: "Entrada",
      status: "active",
      logical_address: "192.168.1.10",
      physical_address: "",
      communication_protocol: "TCP",
      operation_type: "entrada",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid enum values", () => {
    const result = readerSchema.safeParse({
      identifier: "RDR-01",
      device_type: "RFID",
      manufacturer: "ACME",
      model: "X1",
      location: "Entrada",
      status: "bad",
      logical_address: "addr",
      communication_protocol: "TCP",
      operation_type: "entrada",
    });
    expect(result.success).toBe(false);
  });
});
