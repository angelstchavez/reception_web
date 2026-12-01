import { describe, expect, it } from "vitest";

import type { Role } from "@/types";

import { NAV_ITEMS, ROUTE_ACCESS, canAccess, homeForRole, isWebRole } from "./permissions";

const NON_WEB_ROLES: Role[] = ["guard", "professor", "student", "visitor"];

describe("permissions", () => {
  it("admin puede abrir todas las rutas registradas", () => {
    // Arrange / Act / Assert
    for (const prefix of Object.keys(ROUTE_ACCESS)) {
      expect(canAccess("admin", prefix)).toBe(true);
    }
  });

  it("coordinador solo abre la gestión académica, los reportes y su perfil", () => {
    expect(canAccess("coordinador", "/academic")).toBe(true);
    expect(canAccess("coordinador", "/groups/123")).toBe(true);
    expect(canAccess("coordinador", "/enrollments")).toBe(true);
    expect(canAccess("coordinador", "/attendance")).toBe(true);
    expect(canAccess("coordinador", "/reports")).toBe(true);
    expect(canAccess("coordinador", "/profile")).toBe(true);
    for (const adminOnly of ["/dashboard", "/users", "/events", "/vehicles", "/access-points", "/readers", "/ble-attendance", "/visitors", "/vehicle-access"]) {
      expect(canAccess("coordinador", adminOnly)).toBe(false);
    }
  });

  it.each(NON_WEB_ROLES)("%s no puede abrir ninguna ruta del panel", (role) => {
    for (const prefix of Object.keys(ROUTE_ACCESS)) {
      expect(canAccess(role, prefix)).toBe(false);
    }
  });

  it("una ruta privada no registrada queda reservada a admin (default cerrado)", () => {
    expect(canAccess("admin", "/ruta-nueva")).toBe(true);
    expect(canAccess("coordinador", "/ruta-nueva")).toBe(false);
    expect(canAccess("guard", "/ruta-nueva")).toBe(false);
  });

  it("no confunde prefijos parecidos", () => {
    expect(canAccess("coordinador", "/groupsx")).toBe(false);
    expect(canAccess("coordinador", "/academic-extra")).toBe(false);
  });

  it("homeForRole envía a los roles sin acceso web a /sin-acceso", () => {
    expect(homeForRole("admin")).toBe("/dashboard");
    expect(homeForRole("coordinador")).toBe("/academic");
    for (const role of NON_WEB_ROLES) expect(homeForRole(role)).toBe("/sin-acceso");
  });

  it("isWebRole solo acepta admin y coordinador", () => {
    expect(isWebRole("admin")).toBe(true);
    expect(isWebRole("coordinador")).toBe(true);
    for (const role of NON_WEB_ROLES) expect(isWebRole(role)).toBe(false);
  });

  it("el menú lateral se deriva de la misma tabla de roles", () => {
    for (const item of NAV_ITEMS) {
      expect(ROUTE_ACCESS[item.url]).toEqual(item.roles);
    }
    expect(NAV_ITEMS.find((i) => i.url === "/users")?.roles).toEqual(["admin"]);
  });
});
