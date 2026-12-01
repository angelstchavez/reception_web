// features/users/schemas.test.ts
import { describe, it, expect } from "vitest";
import { CREATABLE_ROLES } from "@/lib/constants/roles";
import { createUserSchema } from "./schemas";

describe("createUserSchema", () => {
  it("acepta un payload válido mínimo", () => {
    const result = createUserSchema.safeParse({
      full_name: "Ana Pérez",
      email: "ana@example.com",
      password: "segura123",
      role: "guard",
      institutional_id: "",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza email inválido", () => {
    const r = createUserSchema.safeParse({
      full_name: "X",
      email: "no-es-correo",
      password: "segura123",
      role: "guard",
    });
    expect(r.success).toBe(false);
  });

  it("rechaza contraseña sin dígito, sin letra o menor a 8", () => {
    const base = { full_name: "X", email: "a@b.com", role: "guard" } as const;
    expect(
      createUserSchema.safeParse({ ...base, password: "solamenteletras" })
        .success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...base, password: "12345678" }).success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...base, password: "a1" }).success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...base, password: "a1234567" }).success,
    ).toBe(true);
  });

  it("rechaza el rol visitor (422 en el backend)", () => {
    const r = createUserSchema.safeParse({
      full_name: "X",
      email: "a@b.com",
      password: "segura123",
      role: "visitor",
    });
    expect(r.success).toBe(false);
  });

  it("acepta todos los roles que la UI ofrece", () => {
    for (const role of CREATABLE_ROLES) {
      const r = createUserSchema.safeParse({
        full_name: "X",
        email: "a@b.com",
        password: "segura123",
        role,
      });
      expect(r.success, `rol ${role}`).toBe(true);
    }
  });

  it("los valores del enum coinciden con CREATABLE_ROLES", () => {
    const fromSchema = (
      createUserSchema.shape.role as unknown as { options: string[] }
    ).options;
    expect([...fromSchema].sort()).toEqual([...CREATABLE_ROLES].sort());
  });
});
