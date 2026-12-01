"use client";

import { SWRConfig } from "swr";

import { defaultSWRConfig } from "@/lib/api/swr";

export function SwrProvider({ children }: { children: React.ReactNode }) {
  return <SWRConfig value={defaultSWRConfig}>{children}</SWRConfig>;
}
