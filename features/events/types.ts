import type { EventType } from "@/types";

export type EventsFilterState = {
  page: number; // 1-based
  size: number;
  type?: EventType;
  userId?: string;
};

export type ListParams = {
  limit: number;
  offset: number;
  user_id?: string;
};
