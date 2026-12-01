export type AllowedRoute = {
  methods: readonly string[];
  pattern: RegExp;
};

export const ALLOWED_ROUTES: ReadonlyArray<AllowedRoute> = [
  { methods: ["POST"], pattern: /^auth\/(login|refresh|logout)$/ },
  { methods: ["GET"], pattern: /^auth\/me$/ },
  { methods: ["GET", "POST"], pattern: /^users$/ },
  { methods: ["GET"], pattern: /^access-events$/ },
  { methods: ["GET"], pattern: /^access-points$/ },
  { methods: ["GET"], pattern: /^metrics\/access$/ },
];

export function isAllowed(method: string, path: string): boolean {
  const m = method.toUpperCase();
  const p = path.replace(/^\/+/, "").replace(/\/+$/, "");
  return ALLOWED_ROUTES.some((r) => r.methods.includes(m) && r.pattern.test(p));
}
