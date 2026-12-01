"use client";

import useSWR from "swr";
import { accessPointsService } from "../services/access-points.service";

export function useAccessPoints() {
  return useSWR("access-points", () => accessPointsService.list(), {
    revalidateOnFocus: false,
  });
}
