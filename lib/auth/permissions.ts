import type { Role } from "@/types";

export const ROUTE_ACCESS = {
  "/dashboard": ["admin"],
  "/reports": ["admin"],
  "/events": ["admin", "guard"],
  "/users": ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export function homeForRole(role: Role): string {
  if (role === "admin") return "/dashboard";
  if (role === "guard") return "/events";
  return "/sin-acceso";
}

export function canAccess(role: Role, pathname: string): boolean {
  const entry = Object.entries(ROUTE_ACCESS).find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return entry ? (entry[1] as readonly Role[]).includes(role) : false;
}

export const NAV_ITEMS = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: "LayoutDashboard",
    roles: ["admin"] as const,
  },
  {
    title: "Reportes",
    url: "/reports",
    icon: "ChartNoAxesCombined",
    roles: ["admin"] as const,
  },
  {
    title: "Eventos de acceso",
    url: "/events",
    icon: "ListChecks",
    roles: ["admin", "guard"] as const,
  },
  {
    title: "Usuarios",
    url: "/users",
    icon: "UsersRound",
    roles: ["admin"] as const,
  },
] as const;
