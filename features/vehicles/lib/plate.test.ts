import { describe, expect, it } from "vitest";

import { isReasonablePlate, normalizePlate } from "./plate";

describe("normalizePlate", () => {
  it("uppercases and strips spaces and dashes", () => {
    expect(normalizePlate(" abc-123 ")).toBe("ABC123");
  });
});

describe("isReasonablePlate", () => {
  it("accepts alphanumeric 4-10 chars", () => {
    expect(isReasonablePlate("ABC123")).toBe(true);
    expect(isReasonablePlate("A1B2C3D4")).toBe(true);
  });

  it("rejects too short or non-alphanumeric", () => {
    expect(isReasonablePlate("AB")).toBe(false);
    expect(isReasonablePlate("ABC 12@")).toBe(false);
  });
});
