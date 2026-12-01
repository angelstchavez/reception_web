import {
  Bluetooth,
  BookOpenCheck,
  CalendarDays,
  Car,
  ChartNoAxesCombined,
  ClipboardCheck,
  DoorOpen,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Radio,
  ScanLine,
  UserPlus,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP = {
  LayoutDashboard,
  ChartNoAxesCombined,
  ListChecks,
  UsersRound,
  UserPlus,
  DoorOpen,
  Radio,
  Car,
  ScanLine,
  GraduationCap,
  CalendarDays,
  BookOpenCheck,
  ClipboardCheck,
  Bluetooth,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICON_MAP;
