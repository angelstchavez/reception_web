// lib/api/client.ts
import { ApiError } from "./errors";
import { buildQuery, type QueryParams } from "./query";

const BASE = "/api/reception";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  params?: QueryParams;
  signal?: AbortSignal;
  headers?: HeadersInit;
};

function normalizePath(path: string): string {
  return path.replace(/^\/+/, "");
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, params, signal, headers } = opts;
  const url = `${BASE}/${normalizePath(path)}${buildQuery(params)}`;

  const res = await fetch(url, {
    method,
    credentials: "include",
    signal,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204 || res.status === 205 || res.status === 304) {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const payload: unknown = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const obj =
      isJson && payload && typeof payload === "object"
        ? (payload as Record<string, unknown>)
        : undefined;
    const detail = obj?.detail;
    const message =
      (typeof detail === "string" && detail) ||
      (detail && typeof detail === "object" && "message" in detail
        ? String((detail as Record<string, unknown>).message)
        : "") ||
      res.statusText ||
      `Error ${res.status}`;
    throw new ApiError(res.status, message, detail ?? payload);
  }

  return payload as T;
}

export const apiClient = {
  get: <T>(path: string, opts?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...opts, method: "GET" }),
  post: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...opts, method: "POST", body }),
  put: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...opts, method: "PUT", body }),
  patch: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...opts, method: "PATCH", body }),
  del: <T>(path: string, opts?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...opts, method: "DELETE" }),
  delete: <T>(path: string, opts?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...opts, method: "DELETE" }),
  upload: async <T>(
    path: string,
    formData: FormData,
    opts?: Omit<RequestOptions, "method" | "body">,
  ): Promise<T> => {
    const url = `${BASE}/${normalizePath(path)}${buildQuery(opts?.params)}`;
    const res = await fetch(url, {
      method: "POST",
      credentials: "include",
      signal: opts?.signal,
      headers: { ...opts?.headers },
      body: formData,
    });

    if (res.status === 204 || res.status === 205 || res.status === 304) {
      return undefined as T;
    }

    const contentType = res.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload: unknown = isJson ? await res.json() : await res.text();

    if (!res.ok) {
      const obj =
        isJson && payload && typeof payload === "object"
          ? (payload as Record<string, unknown>)
          : undefined;
      const detail = obj?.detail;
      const message =
        (typeof detail === "string" && detail) ||
        (detail && typeof detail === "object" && "message" in detail
          ? String((detail as Record<string, unknown>).message)
          : "") ||
        res.statusText ||
        `Error ${res.status}`;
      throw new ApiError(res.status, message, detail ?? payload);
    }

    return payload as T;
  },
};

/** Fetcher para SWR: acepta string o [path, params]. */
export async function fetcher<T>(
  key: string | [string, QueryParams?],
): Promise<T> {
  if (typeof key === "string") return apiClient.get<T>(key);
  const [path, params] = key;
  return apiClient.get<T>(path, { params });
}
