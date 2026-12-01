import {
  ChartNoAxesCombined,
  LayoutDashboard,
  ListChecks,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP = {
  LayoutDashboard,
  ChartNoAxesCombined,
  ListChecks,
  UsersRound,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICON_MAP;
