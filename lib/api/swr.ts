import { fetcher } from "./client";

export const defaultSWRConfig = {
  fetcher,
  revalidateOnFocus: false,
  shouldRetryOnError: (err: unknown) => {
    const status = (err as { status?: number } | null)?.status;
    return status !== 401 && status !== 403 && status !== 404;
  },
} as const;
