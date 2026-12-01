// features/metrics/lib/normalize.test.ts
import { describe, it, expect } from "vitest";
import {
  fillHours,
  sumHours,
  topHours,
  busiestHourLabel,
  normalizeDays,
  normalizeRoles,
  normalizePoints,
  normalizeDenials,
} from "./normalize";

describe("fillHours", () => {
  it("rellena 24 puntos desde datos sparse", () => {
    const out = fillHours(
      [{ hour: 8, count: 3 }],
      [
        { hour: 8, count: 1 },
        { hour: 17, count: 2 },
      ],
    );
    expect(out).toHaveLength(24);
    expect(out[8]).toEqual({ hour: 8, entries: 3, exits: 1 });
    expect(out[17]).toEqual({ hour: 17, entries: 0, exits: 2 });
    expect(out[0]).toEqual({ hour: 0, entries: 0, exits: 0 });
  });

  it("null / undefined → ceros", () => {
    const out = fillHours(null, undefined);
    expect(out).toHaveLength(24);
    expect(out.every((p) => p.entries === 0 && p.exits === 0)).toBe(true);
  });
});

describe("sumHours", () => {
  it("suma entradas y salidas por separado", () => {
    const pts = fillHours(
      [
        { hour: 1, count: 2 },
        { hour: 2, count: 3 },
      ],
      [{ hour: 1, count: 1 }],
    );
    expect(sumHours(pts, "entries")).toBe(5);
    expect(sumHours(pts, "exits")).toBe(1);
  });
});

describe("topHours", () => {
  it("ordena por total (entradas + salidas) y corta a N", () => {
    const pts = fillHours(
      [
        { hour: 8, count: 10 },
        { hour: 12, count: 5 },
        { hour: 18, count: 7 },
      ],
      [
        { hour: 8, count: 2 },
        { hour: 18, count: 5 },
      ],
    );
    const top = topHours(pts, 2);
    expect(top[0]).toEqual({ hour: 8, total: 12 });
    expect(top[1]).toEqual({ hour: 18, total: 12 });
    expect(top).toHaveLength(2);
  });
});

describe("busiestHourLabel", () => {
  it("acepta { hour } o number", () => {
    expect(busiestHourLabel({ hour: 7 })).toBe("07:00");
    expect(busiestHourLabel(7)).toBe("07:00");
    expect(busiestHourLabel(0)).toBe("00:00");
    expect(busiestHourLabel(null)).toBe("");
    expect(busiestHourLabel(undefined)).toBe("");
  });
});

describe("normalizeDays", () => {
  it("ordena por fecha ascendente y mapea date→day, count→entries", () => {
    expect(
      normalizeDays([
        { date: "2026-11-02", count: 1 },
        { date: "2026-11-01", count: 3 },
      ]),
    ).toEqual([
      { day: "2026-11-01", entries: 3 },
      { day: "2026-11-02", entries: 1 },
    ]);
  });

  it("null / undefined → []", () => {
    expect(normalizeDays(null)).toEqual([]);
    expect(normalizeDays(undefined)).toEqual([]);
  });
});

describe("normalizeRoles", () => {
  it("ordena por count descendente", () => {
    const out = normalizeRoles([
      { role: "student", count: 5 },
      { role: "admin", count: 20 },
    ]);
    expect(out[0]).toEqual({ role: "admin", count: 20 });
  });
});

describe("normalizePoints", () => {
  it("usa id como key y cae en 'Sin nombre'", () => {
    const out = normalizePoints([
      { access_point_id: "a", access_point_name: "Puerta 1", count: 4 },
      { access_point_name: "", count: 1 },
    ]);
    expect(out[0]).toEqual({ key: "a", name: "Puerta 1", count: 4 });
    expect(out[1].name).toBe("Sin nombre");
    expect(out[1].key.startsWith("unknown-")).toBe(true);
  });
});

describe("normalizeDenials", () => {
  it("ordena por count descendente", () => {
    expect(
      normalizeDenials([
        { reason: "a", count: 1 },
        { reason: "b", count: 5 },
      ])[0].reason,
    ).toBe("b");
  });
});
