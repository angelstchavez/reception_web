import { describe, expect, it } from "vitest";

import { isAllowed } from "./allowlist";

const ID = "123e4567-e89b-12d3-a456-426614174000";

describe("gateway allowlist", () => {
  it.each([
    ["GET", "users"],
    ["POST", "users"],
    ["GET", `users/${ID}/card-credential`],
    ["POST", `card-credentials/${ID}/block`],
    ["POST", `card-credentials/${ID}/revoke`],
    ["POST", `schedule-blocks/${ID}/attendance-sessions/open`],
    ["POST", `attendance-sessions/${ID}/close`],
    ["GET", "ble-attendance/lists"],
    ["GET", "vehicle-access"],
  ])("permite la ruta administrativa %s %s", (method, path) => {
    expect(isAllowed(method, path)).toBe(true);
  });

  it.each([
    ["POST", "users/visitors"],
    ["POST", "vehicle-access/anpr/scan"],
    ["POST", "vehicle-access/manual-check"],
    ["GET", "vehicle-access/manual-check/ABC123"],
    ["POST", "ble-attendance/lists"],
    ["PATCH", `ble-attendance/lists/${ID}`],
    ["POST", `ble-attendance/lists/${ID}/students`],
    ["GET", "users/me/subject-groups"],
    ["GET", "vehicles/me"],
    ["GET", "enrollments/me"],
    ["POST", "access-events/scan"],
    ["POST", "class-attendance/scan"],
  ])("bloquea el flujo operativo o de autoservicio %s %s", (method, path) => {
    expect(isAllowed(method, path)).toBe(false);
  });

  it("no existe DELETE para bloques de horario", () => {
    expect(isAllowed("DELETE", `groups/${ID}/schedule-blocks/${ID}`)).toBe(false);
    expect(isAllowed("PATCH", `groups/${ID}/schedule-blocks/${ID}`)).toBe(false);
    expect(isAllowed("PATCH", `schedule-blocks/${ID}`)).toBe(true);
  });
});
