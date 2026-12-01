import { fetcher } from "./client";

export const defaultSWRConfig = {
  fetcher,
  revalidateOnFocus: false,
  revalidateIfStale: false,
  dedupingInterval: 10_000,
  keepPreviousData: true,
  errorRetryCount: 2,
  shouldRetryOnError: (err: unknown) => {
    const status = (err as { status?: number } | null)?.status;
    return status !== 401 && status !== 403 && status !== 404;
  },
} as const;
