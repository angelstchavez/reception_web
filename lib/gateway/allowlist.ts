export type AllowedRoute = {
  methods: readonly string[];
  pattern: RegExp;
};

const ID = "[0-9a-fA-F-]{36}";
const r = (methods: readonly string[], re: string): AllowedRoute => ({
  methods,
  pattern: new RegExp(`^${re}$`),
});

const ACADEMIC_RESOURCES = [
  "academic-terms",
  "faculties",
  "programs",
  "subjects",
  "classrooms",
] as const;

export const ALLOWED_ROUTES: ReadonlyArray<AllowedRoute> = [
  // Auth
  r(["POST"], "auth/(login|refresh|logout)"),
  r(["GET"], "auth/me"),
  r(["POST"], "auth/register-academic"),


  // Uploads
  r(["POST"], "uploads"),

  // Users / credentials / visitors
  r(["GET", "POST"], "users"),
  r(["POST"], "users/visitors"),
  r(["GET"], `users/${ID}/card-credential`),
  r(["POST"], `card-credentials/${ID}/(block|revoke)`),

  // Profile / self-service
  r(["PATCH"], "users/me/photo"),
  r(["GET"], "users/me/subject-groups"),

  // Access points and readers
  r(["GET", "POST"], "access-points"),
  r(["GET", "PATCH"], `access-points/${ID}`),
  r(["POST"], `access-points/${ID}/(activate|deactivate)`),
  r(["GET", "POST"], "readers"),
  r(["GET", "PATCH"], `readers/${ID}`),
  r(["POST"], `readers/${ID}/(activate|deactivate)`),

  // Access events
  r(["GET"], "access-events"),
  r(["GET"], `access-events/${ID}`),

  // Vehicles
  r(["GET", "POST"], "vehicles"),
  r(["GET"], "vehicles/me"),
  r(["GET", "PATCH"], `vehicles/${ID}`),
  r(["POST"], `vehicles/${ID}/(activate|deactivate)`),

  // Vehicle access
  r(["GET"], "vehicle-access"),
  r(["POST"], "vehicle-access/anpr/scan"),
  r(["GET"], "vehicle-access/manual-check/[^/]+"),
  r(["POST"], "vehicle-access/manual-check"),

  // Academic structure
  ...ACADEMIC_RESOURCES.flatMap((res) => [
    r(["GET", "POST"], res),
    r(["GET", "PATCH"], `${res}/${ID}`),
    r(["POST"], `${res}/${ID}/(activate|deactivate)`),
  ]),

  // Groups / schedules / enrollments
  r(["GET", "POST"], "groups"),
  r(["GET", "PATCH"], `groups/${ID}`),
  r(["POST"], `groups/${ID}/(activate|deactivate)`),
  r(["GET", "POST"], `groups/${ID}/schedule-blocks`),
  r(["PATCH"], `schedule-blocks/${ID}`),
  r(["POST"], `schedule-blocks/${ID}/(activate|deactivate)`),
  r(["GET", "POST"], "enrollments"),
  r(["GET"], "enrollments/me"),
  r(["POST"], `enrollments/${ID}/deactivate`),

  // Attendance
  r(["POST"], `schedule-blocks/${ID}/attendance-sessions/open`),
  r(["GET"], `schedule-blocks/${ID}/attendance-sessions`),
  r(["GET"], `schedule-blocks/${ID}/supervision`),
  r(["POST"], `attendance-sessions/${ID}/close`),
  r(["GET"], "class-attendance"),
  r(["GET"], "attendance-alerts"),

  // BLE attendance
  r(["GET", "POST"], "ble-attendance/lists"),
  r(["GET", "PATCH"], `ble-attendance/lists/${ID}`),
  r(["POST"], `ble-attendance/lists/${ID}/students`),

  // Metrics
  r(["GET"], "metrics/(access|vehicles|attendance)"),
];

export function isAllowed(method: string, path: string): boolean {
  const m = method.toUpperCase();
  const p = path.replace(/^\/+/, "").replace(/\/+$/, "");
  return ALLOWED_ROUTES.some((route) => route.methods.includes(m) && route.pattern.test(p));
}
