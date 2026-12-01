import { describe, expect, it } from "vitest";

import { addDays, dayCount, presetToRange } from "./range";

describe("metrics range", () => {
  it("adds days across month boundaries", () => {
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("creates preset ranges from fixed now", () => {
    const now = new Date("2026-05-15T12:00:00Z");
    expect(presetToRange("today", now)).toEqual({ from: "2026-05-15", to: "2026-05-15" });
    expect(presetToRange("7d", now)).toEqual({ from: "2026-05-09", to: "2026-05-15" });
    expect(presetToRange("month", now)).toEqual({ from: "2026-05-01", to: "2026-05-15" });
  });

  it("counts inclusive days", () => {
    expect(dayCount({ from: "2026-05-01", to: "2026-05-01" })).toBe(1);
    expect(dayCount({ from: "2026-05-01", to: "2026-05-07" })).toBe(7);
  });
});
