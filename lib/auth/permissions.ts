import type { Role } from "@/types";

export const ROUTE_ACCESS = {
  "/dashboard": ["admin"],
  "/reports": ["admin", "coordinador"],
  "/events": ["admin", "guard"],
  "/users": ["admin"],
  "/professors": ["admin"],
  "/visitors": ["admin", "guard"],
  "/access-points": ["admin"],
  "/readers": ["admin"],
  "/vehicles": ["admin", "guard"],
  "/vehicle-access": ["admin", "guard"],
  "/academic": ["admin", "coordinador"],
  "/groups": ["admin", "coordinador"],
  "/enrollments": ["admin", "coordinador"],
  "/attendance": ["admin", "coordinador", "guard", "professor"],
  "/ble-attendance": ["admin", "professor"],
  "/profile": ["admin", "coordinador", "guard", "professor", "student", "visitor"],
} as const satisfies Record<string, readonly Role[]>;

export function homeForRole(role: Role): string {
  if (role === "admin") return "/dashboard";
  if (role === "guard") return "/events";
  if (role === "coordinador") return "/academic";
  if (role === "professor") return "/attendance";
  return "/sin-acceso";
}

export function canAccess(role: Role, pathname: string): boolean {
  const entry = Object.entries(ROUTE_ACCESS).find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return entry ? (entry[1] as readonly Role[]).includes(role) : false;
}

export type NavGroup = "Operación" | "Catálogo" | "Académico" | "Análisis";

export const NAV_ITEMS = [
  { title: "Dashboard", url: "/dashboard", icon: "LayoutDashboard", group: "Operación", roles: ["admin"] },
  { title: "Eventos de acceso", url: "/events", icon: "ListChecks", group: "Operación", roles: ["admin", "guard"] },
  { title: "Acceso vehicular", url: "/vehicle-access", icon: "ScanLine", group: "Operación", roles: ["admin", "guard"] },
  { title: "Visitantes", url: "/visitors", icon: "UserPlus", group: "Operación", roles: ["admin", "guard"] },

  { title: "Usuarios", url: "/users", icon: "UsersRound", group: "Catálogo", roles: ["admin"] },
  { title: "Profesores", url: "/professors", icon: "GraduationCap", group: "Académico", roles: ["admin"] },
  { title: "Vehículos", url: "/vehicles", icon: "Car", group: "Catálogo", roles: ["admin", "guard"] },
  { title: "Puntos de acceso", url: "/access-points", icon: "DoorOpen", group: "Catálogo", roles: ["admin"] },
  { title: "Lectores", url: "/readers", icon: "Radio", group: "Catálogo", roles: ["admin"] },

  { title: "Estructura académica", url: "/academic", icon: "GraduationCap", group: "Académico", roles: ["admin", "coordinador"] },
  { title: "Grupos", url: "/groups", icon: "CalendarDays", group: "Académico", roles: ["admin", "coordinador"] },
  { title: "Matrículas", url: "/enrollments", icon: "BookOpenCheck", group: "Académico", roles: ["admin", "coordinador"] },
  { title: "Asistencia", url: "/attendance", icon: "ClipboardCheck", group: "Académico", roles: ["admin", "coordinador", "guard", "professor"] },
  { title: "Asistencia BLE", url: "/ble-attendance", icon: "Bluetooth", group: "Académico", roles: ["admin", "professor"] },

  { title: "Reportes", url: "/reports", icon: "ChartNoAxesCombined", group: "Análisis", roles: ["admin", "coordinador"] },
] as const satisfies ReadonlyArray<{
  title: string;
  url: string;
  icon: string;
  group: NavGroup;
  roles: readonly Role[];
}>;
