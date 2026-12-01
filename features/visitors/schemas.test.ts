import { describe, expect, it } from "vitest";

import { createVisitorSchema } from "./schemas";

describe("createVisitorSchema", () => {
  it("accepts a valid future visitor", () => {
    const result = createVisitorSchema.safeParse({
      full_name: "  Visitante  ",
      email: "TEST@EXAMPLE.COM",
      password: "Temporal123!",
      access_expires_at: "2099-12-31T23:59",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.full_name).toBe("Visitante");
      expect(result.data.email).toBe("test@example.com");
    }
  });

  it("rejects a past expiration date with exact message", () => {
    const result = createVisitorSchema.safeParse({
      full_name: "Visitante",
      email: "v@example.com",
      password: "Temporal123!",
      access_expires_at: "2020-01-01T10:00",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.access_expires_at).toContain(
        "La fecha de vencimiento debe estar en el futuro",
      );
    }
  });

  it("rejects weak password and invalid email", () => {
    const result = createVisitorSchema.safeParse({
      full_name: "Visitante",
      email: "bad-email",
      password: "short",
      access_expires_at: "2099-01-01T10:00",
    });

    expect(result.success).toBe(false);
  });
});