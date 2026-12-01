import { describe, it, expect } from "vitest";
import {
  EVENT_TYPE_META,
  DENIAL_REASON_LABEL,
  describeReason,
} from "./event-labels";

describe("event-labels", () => {
  it("cubre los 5 tipos de evento del contrato", () => {
    expect(Object.keys(EVENT_TYPE_META).sort()).toEqual(
      [
        "access_denied",
        "credential_blocked",
        "entry",
        "exit",
        "invalid_credential",
      ].sort(),
    );
  });

  it("cada tipo tiene icono y variante", () => {
    for (const meta of Object.values(EVENT_TYPE_META)) {
      expect(meta.icon).toBeTruthy();
      expect(meta.variant).toBeTruthy();
    }
  });

  it("describe motivos conocidos", () => {
    for (const [key, label] of Object.entries(DENIAL_REASON_LABEL)) {
      expect(describeReason(key)).toBe(label);
    }
  });

  it("agrupa unknown_access_point:* en un único texto", () => {
    expect(describeReason("unknown_access_point:abc")).toBe(
      "Punto de acceso desconocido",
    );
    expect(describeReason("unknown_access_point:")).toBe(
      "Punto de acceso desconocido",
    );
  });

  it("devuelve razones desconocidas tal cual (sin romper)", () => {
    expect(describeReason("explosion_in_backend")).toBe("explosion_in_backend");
    expect(describeReason("TimeoutError: connection reset")).toBe(
      "TimeoutError: connection reset",
    );
  });

  it('null/undefined/vacío → ""', () => {
    expect(describeReason(null)).toBe("");
    expect(describeReason(undefined)).toBe("");
    expect(describeReason("")).toBe("");
  });
});
