import { describe, expect, it } from "vitest";

import { config } from "@/proxy";

// El matcher es "todo es privado salvo lo público y lo estático": una ruta nueva no puede
// quedar fuera de la guarda por olvidar registrarla.
const matcher = new RegExp(`^${config.matcher[0]}$`);

describe("proxy matcher", () => {
  it.each(["/dashboard", "/users", "/groups/abc", "/ruta-nueva-que-no-existe", "/sin-acceso", "/profile"])(
    "aplica la guarda a %s",
    (path) => {
      expect(matcher.test(path)).toBe(true);
    },
  );

  it.each(["/login", "/privacy", "/terms", "/api/reception/users", "/_next/static/chunk.js", "/favicon.ico", "/logo.svg"])(
    "no aplica la guarda a %s",
    (path) => {
      expect(matcher.test(path)).toBe(false);
    },
  );
});
