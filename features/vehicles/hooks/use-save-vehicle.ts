"use client";

import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { VehicleCreate, VehicleUpdate } from "@/types";
import { vehiclesService } from "../services/vehicles.service";

export function useSaveVehicle(id?: string) {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(
    id ? ["vehicles/update", id] : "vehicles/create",
    async (_k: unknown, { arg }: { arg: VehicleCreate | VehicleUpdate }) =>
      id ? vehiclesService.update(id, arg as VehicleUpdate) : vehiclesService.create(arg as VehicleCreate),
  );
  return {
    ...mutation,
    async trigger(arg: VehicleCreate | VehicleUpdate) {
      const result = await mutation.trigger(arg);
      await mutate((key) => Array.isArray(key) && key[0] === "vehicles", undefined, { revalidate: true });
      return result;
    },
  };
}