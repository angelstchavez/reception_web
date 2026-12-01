"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { vehicleAccessService } from "../services/vehicle-access.service";

export function useAnprScan() {
  const { mutate } = useSWRConfig();
  return useSWRMutation(
    "vehicle-access/anpr",
    async (_k, { arg }: { arg: { file: File; accessPointId: string } }) => {
      const result = await vehicleAccessService.anprScan(arg.file, arg.accessPointId);
      await mutate((key) => Array.isArray(key) && key[0] === "vehicle-access", undefined, { revalidate: true });
      return result;
    },
  );
}
