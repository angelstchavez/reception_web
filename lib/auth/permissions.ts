import type { Role } from "@/types";

/**
 * Única fuente de verdad de los roles del panel web.
 *
 * El panel es administrativo: `admin` entra a todo y `coordinador` solo a la gestión
 * académica y a los reportes de asistencia. El resto de roles (guardia, profesor,
 * estudiante, visitante) trabajan en la app móvil y no tienen sesión web.
 * Una ruta privada que no figure aquí queda reservada a `admin` (ver `canAccess`).
 */
export const WEB_ROLES = ["admin", "coordinador"] as const satisfies readonly Role[];

export function isWebRole(role: Role): boolean {
  return (WEB_ROLES as readonly Role[]).includes(role);
}

export type NavGroup = "Operación" | "Catálogo" | "Académico" | "Análisis";

type RouteRule = {
  readonly prefix: string;
  readonly roles: readonly Role[];
  /** Si existe, la ruta aparece en el menú lateral. */
  readonly nav?: { readonly title: string; readonly icon: string; readonly group: NavGroup };
};

const ADMIN: readonly Role[] = ["admin"];
const ADMIN_COORD: readonly Role[] = ["admin", "coordinador"];

const ROUTES = [
  { prefix: "/dashboard", roles: ADMIN, nav: { title: "Dashboard", icon: "LayoutDashboard", group: "Operación" } },
  { prefix: "/events", roles: ADMIN, nav: { title: "Eventos de acceso", icon: "ListChecks", group: "Operación" } },
  { prefix: "/vehicle-access", roles: ADMIN, nav: { title: "Acceso vehicular", icon: "ScanLine", group: "Operación" } },
  { prefix: "/visitors", roles: ADMIN, nav: { title: "Visitantes", icon: "UserPlus", group: "Operación" } },

  { prefix: "/users", roles: ADMIN, nav: { title: "Usuarios", icon: "UsersRound", group: "Catálogo" } },
  { prefix: "/vehicles", roles: ADMIN, nav: { title: "Vehículos", icon: "Car", group: "Catálogo" } },
  { prefix: "/access-points", roles: ADMIN, nav: { title: "Puntos de acceso", icon: "DoorOpen", group: "Catálogo" } },
  { prefix: "/readers", roles: ADMIN, nav: { title: "Lectores", icon: "Radio", group: "Catálogo" } },

  { prefix: "/academic", roles: ADMIN_COORD, nav: { title: "Estructura académica", icon: "GraduationCap", group: "Académico" } },
  { prefix: "/groups", roles: ADMIN_COORD, nav: { title: "Grupos", icon: "CalendarDays", group: "Académico" } },
  { prefix: "/enrollments", roles: ADMIN_COORD, nav: { title: "Matrículas", icon: "BookOpenCheck", group: "Académico" } },
  { prefix: "/attendance", roles: ADMIN_COORD, nav: { title: "Asistencia", icon: "ClipboardCheck", group: "Académico" } },
  { prefix: "/ble-attendance", roles: ADMIN, nav: { title: "Asistencia BLE", icon: "Bluetooth", group: "Académico" } },

  { prefix: "/reports", roles: ADMIN_COORD, nav: { title: "Reportes", icon: "ChartNoAxesCombined", group: "Análisis" } },

  { prefix: "/profile", roles: ADMIN_COORD },
] as const satisfies ReadonlyArray<RouteRule>;

export const ROUTE_ACCESS: Record<string, readonly Role[]> = Object.fromEntries(
  ROUTES.map((route) => [route.prefix, route.roles]),
);

export function homeForRole(role: Role): string {
  if (role === "admin") return "/dashboard";
  if (role === "coordinador") return "/academic";
  return "/sin-acceso";
}

/**
 * Default cerrado: una ruta privada que no está en la tabla solo la puede abrir `admin`,
 * de modo que añadir una página nueva sin registrarla nunca la deja abierta a otros roles.
 */
export function canAccess(role: Role, pathname: string): boolean {
  const rule = ROUTES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return rule ? (rule.roles as readonly Role[]).includes(role) : role === "admin";
}

export const NAV_ITEMS = ROUTES.flatMap((route) =>
  "nav" in route
    ? [{ url: route.prefix, roles: route.roles, ...route.nav }]
    : [],
);
