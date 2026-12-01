"use client";

import useSWR from "swr";

import { readersService } from "../services/readers.service";

export function useReaders(params?: {
  is_active?: boolean;
  limit?: number;
  offset?: number;
}) {
  const { is_active, limit = 50, offset = 0 } = params ?? {};
  return useSWR(
    ["readers", { is_active: is_active ?? null, limit, offset }],
    () => readersService.list({ is_active, limit, offset }),
    { keepPreviousData: true, revalidateOnFocus: false },
  );
}