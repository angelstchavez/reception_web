"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { VehicleManualCheckRequest } from "@/types";
import { vehicleAccessService } from "../services/vehicle-access.service";

export function useManualLookup() {
  return useSWRMutation("vehicle-access/manual-lookup", (_k, { arg }: { arg: string }) =>
    vehicleAccessService.lookup(arg),
  );
}

export function useConfirmManualCheck() {
  const { mutate } = useSWRConfig();
  return useSWRMutation(
    "vehicle-access/manual-confirm",
    async (_k, { arg }: { arg: VehicleManualCheckRequest }) => {
      const result = await vehicleAccessService.confirm(arg);
      await mutate((key) => Array.isArray(key) && key[0] === "vehicle-access", undefined, { revalidate: true });
      return result;
    },
  );
}
