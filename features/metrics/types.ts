import type { Role } from "@/types";

export type DateRange = { from: string; to: string };
export type RangePreset = "today" | "7d" | "30d" | "month";

export type HourlyPoint = { hour: number; entries: number; exits: number };
export type DailyPoint = { day: string; entries: number };
export type RolePoint = { role: Role; count: number };
export type AccessPointSlice = { key: string; name: string; count: number };
export type DenialReasonSlice = { reason: string; count: number };
export type PeakHour = { hour: number; total: number };

export type RateRow = {
  id: string;
  label: string;
  present: number;
  enrolled: number;
  rate: number;
};
