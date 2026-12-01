import type { TokenPair } from "./session-cookies";

// ⚠️ Si lib/env.ts ya exporta la URL del backend, reemplaza esto por
//    `import { env } from "@/lib/env"; const API_BASE_URL = env.API_URL;`
export const API_BASE_URL =
  process.env.BACKEND_URL ??
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000";

export type UpstreamCall = {
  path: string;
  method: string;
  body?: string;
  accessToken?: string;
};

export async function callUpstream({
  path,
  method,
  body,
  accessToken,
}: UpstreamCall): Promise<Response> {
  return fetch(`${API_BASE_URL}/${path.replace(/^\/+/, "")}`, {
    method,
    headers: {
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body,
    cache: "no-store",
  });
}

export async function refreshViaAPI(
  refreshToken: string,
): Promise<TokenPair | null> {
  try {
    const form = new URLSearchParams();
    form.set("refresh_token", refreshToken);

    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as TokenPair;
    if (!data.access_token) return null;
    return data;
  } catch {
    return null;
  }
}

export async function callWithRefreshRetry(args: {
  path: string;
  method: string;
  body?: string;
  accessToken: string;
  refreshToken?: string;
}): Promise<{ response: Response; rotated?: TokenPair }> {
  const { path, method, body, accessToken, refreshToken } = args;

  const first = await callUpstream({ path, method, body, accessToken });
  if (first.status !== 401 || !refreshToken) return { response: first };

  const rotated = await refreshViaAPI(refreshToken);
  if (!rotated) return { response: first };

  const retried = await callUpstream({
    path,
    method,
    body,
    accessToken: rotated.access_token,
  });
  return { response: retried, rotated };
}
