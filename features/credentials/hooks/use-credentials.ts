"use client";

import useSWR from "swr";
import useSWRMutation from "swr/mutation";

import { credentialsService } from "../services/credentials.service";

export function useUserCredential(userId: string | null) {
  return useSWR(
    userId ? ["credential", userId] : null,
    () => credentialsService.getLiveForUser(userId!),
    { revalidateOnFocus: false },
  );
}

export function useCredentialAction(userId: string) {
  return useSWRMutation(
    ["credential-action", userId],
    async (_key, { arg }: { arg: { id: string; action: "block" | "revoke" } }) =>
      arg.action === "block"
        ? credentialsService.block(arg.id)
        : credentialsService.revoke(arg.id),
  );
}
