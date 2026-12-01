import { describe, expect, it } from "vitest";

import { formatInt, formatMinutes, formatPercent } from "./number";

describe("number format", () => {
  it("formats integers and nulls", () => {
    expect(formatInt(1234)).toMatch(/1[.,]234/);
    expect(formatInt(null)).toBe("—");
  });

  it("formats minutes", () => {
    expect(formatMinutes(0)).toBe("0 min");
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(60)).toBe("1 h");
    expect(formatMinutes(75)).toBe("1 h 15 min");
    expect(formatMinutes(undefined)).toBe("—");
  });

  it("formats percent", () => {
    expect(formatPercent(0.256)).toMatch(/25[,.]6.*%/);
    expect(formatPercent(null)).toBe("—");
  });
});
