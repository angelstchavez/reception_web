import type { TokenPair } from "./session-cookies";

export const API_BASE_URL =
  process.env.BACKEND_URL ??
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000";

export type UpstreamBody = BodyInit | null | undefined;

export type UpstreamCall = {
  path: string;
  method: string;
  body?: UpstreamBody;
  accessToken?: string;
  contentType?: string | null;
  /** IP del cliente real: el backend limita por IP y, sin esto, todos comparten la del gateway. */
  forwardedFor?: string | null;
};

export async function callUpstream({
  path,
  method,
  body,
  accessToken,
  contentType,
  forwardedFor,
}: UpstreamCall): Promise<Response> {
  const headers = new Headers();
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  if (forwardedFor) headers.set("X-Forwarded-For", forwardedFor);
  if (body !== undefined && body !== null) {
    if (contentType) {
      headers.set("Content-Type", contentType);
    } else if (!(body instanceof FormData) && !(body instanceof URLSearchParams)) {
      headers.set("Content-Type", "application/json");
    }
  }

  return fetch(`${API_BASE_URL}/${path.replace(/^\/+/, "")}`, {
    method,
    headers,
    body,
    cache: "no-store",
  });
}

export async function refreshViaAPI(
  refreshToken: string,
): Promise<TokenPair | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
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
  body?: UpstreamBody;
  accessToken: string;
  refreshToken?: string;
  contentType?: string | null;
  forwardedFor?: string | null;
}): Promise<{ response: Response; rotated?: TokenPair }> {
  const { path, method, body, accessToken, refreshToken, contentType, forwardedFor } = args;

  const first = await callUpstream({
    path,
    method,
    body,
    accessToken,
    contentType,
    forwardedFor,
  });
  if (first.status !== 401 || !refreshToken) return { response: first };

  const rotated = await refreshViaAPI(refreshToken);
  if (!rotated) return { response: first };

  const retried = await callUpstream({
    path,
    method,
    body,
    accessToken: rotated.access_token,
    contentType,
    forwardedFor,
  });
  return { response: retried, rotated };
}
