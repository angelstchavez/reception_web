"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { vehiclesService } from "../services/vehicles.service";

export function useToggleVehicle() {
  const { mutate } = useSWRConfig();
  return useSWRMutation("vehicles/toggle", async (_k, { arg }: { arg: { id: string; active: boolean } }) => {
    const result = arg.active ? await vehiclesService.activate(arg.id) : await vehiclesService.deactivate(arg.id);
    await mutate((key) => Array.isArray(key) && key[0] === "vehicles", undefined, { revalidate: true });
    return result;
  });
}