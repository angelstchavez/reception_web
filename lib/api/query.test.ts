import { describe, expect, it } from "vitest";

import { buildQuery } from "./query";

describe("buildQuery", () => {
  it("returns empty string for no params", () => {
    expect(buildQuery()).toBe("");
    expect(buildQuery({})).toBe("");
  });

  it("skips nullish and empty values", () => {
    expect(buildQuery({ a: "x", b: null, c: undefined, d: "", e: 0, f: false })).toBe(
      "?a=x&e=0&f=false",
    );
  });
});
