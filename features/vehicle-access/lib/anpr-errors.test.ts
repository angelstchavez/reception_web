import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/errors";

import { getAnprErrorMessage } from "./anpr-errors";

describe("getAnprErrorMessage", () => {
  it("maps known 422 codes", () => {
    const err = new ApiError(422, "Unprocessable Entity", "no_plate_detected");
    expect(getAnprErrorMessage(err)).toContain("No se detectó ninguna placa");
  });

  it("falls back for unknown 422 detail", () => {
    const err = new ApiError(422, "Unprocessable Entity", "something_else");
    expect(getAnprErrorMessage(err)).toBe("something_else");
  });
});
