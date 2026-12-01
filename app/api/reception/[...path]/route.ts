import { NextRequest, NextResponse } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/constants";
import { isAllowed } from "@/lib/gateway/allowlist";
import {
  clearSessionOnResponse,
  setSessionOnResponse,
} from "@/lib/gateway/session-cookies";
import { API_BASE_URL, callWithRefreshRetry } from "@/lib/gateway/upstream";

type Ctx = { params: Promise<{ path: string[] }> };

function responseBody(status: number, text: string) {
  return [204, 205, 304].includes(status) ? null : text;
}

async function readRequestBody(req: NextRequest) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD") {
    return { body: undefined, contentType: null as string | null };
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.toLowerCase().includes("multipart/form-data")) {
    const buffer = await req.arrayBuffer();
    return { body: buffer, contentType };
  }

  return { body: await req.text(), contentType: contentType || null };
}

async function forwardAuth(
  req: NextRequest,
  kind: "login" | "refresh",
): Promise<NextResponse> {
  const incomingContentType = req.headers.get("content-type") ?? "";
  const rawBody = await req.text();

  let payload: Record<string, unknown>;
  if (
    incomingContentType.includes("application/json") ||
    rawBody.trim().startsWith("{")
  ) {
    try {
      payload = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json({ detail: "Body JSON inválido" }, { status: 400 });
    }
  } else if (incomingContentType.includes("application/x-www-form-urlencoded")) {
    const form = new URLSearchParams(rawBody);
    payload = Object.fromEntries(form.entries());
  } else {
    return NextResponse.json(
      { detail: `Content-Type no soportado: ${incomingContentType || "(vacío)"}` },
      { status: 415 },
    );
  }

  const upstreamBody =
    kind === "login"
      ? new URLSearchParams({
          username: String(payload.email ?? payload.username ?? ""),
          password: String(payload.password ?? ""),
        }).toString()
      : JSON.stringify({ refresh_token: String(payload.refresh_token ?? "") });

  const upstream = await fetch(`${API_BASE_URL}/auth/${kind}`, {
    method: "POST",
    headers: {
      "Content-Type":
        kind === "login"
          ? "application/x-www-form-urlencoded"
          : "application/json",
    },
    body: upstreamBody,
    cache: "no-store",
  });

  const text = await upstream.text();
  const res = new NextResponse(responseBody(upstream.status, text), {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
    },
  });

  if (upstream.ok) {
    try {
      const tokens = JSON.parse(text) as {
        access_token: string;
        refresh_token?: string;
      };
      if (tokens.access_token) setSessionOnResponse(res, tokens);
    } catch {
      /* el cliente verá el body crudo */
    }
  }
  return res;
}

async function forwardLogout(req: NextRequest): Promise<NextResponse> {
  const accessToken = req.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;

  if (accessToken || refreshToken) {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...(refreshToken ? { refresh_token: refreshToken } : {}),
      }),
      cache: "no-store",
    }).catch(() => undefined);
  }

  return clearSessionOnResponse(NextResponse.json({ ok: true }));
}

async function handle(req: NextRequest, ctx: Ctx): Promise<NextResponse> {
  const { path: segments } = await ctx.params;
  const path = segments.join("/");
  const method = req.method.toUpperCase();

  if (!isAllowed(method, path)) {
    return NextResponse.json({ detail: "Ruta no permitida" }, { status: 404 });
  }

  if (path === "auth/login" && method === "POST") return forwardAuth(req, "login");
  if (path === "auth/refresh" && method === "POST")
    return forwardAuth(req, "refresh");
  if (path === "auth/logout" && method === "POST") return forwardLogout(req);

  const accessToken = req.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;

  if (!accessToken) {
    return NextResponse.json({ detail: "No autenticado" }, { status: 401 });
  }

  const { body, contentType } = await readRequestBody(req);
  const search = req.nextUrl.search;
  const upstreamPath = `${path}${search}`;

  const { response: upstream, rotated } = await callWithRefreshRetry({
    path: upstreamPath,
    method,
    body,
    accessToken,
    refreshToken,
    contentType,
  });

  const text = await upstream.text();
  const passthrough = new NextResponse(responseBody(upstream.status, text), {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
    },
  });

  if (rotated) setSessionOnResponse(passthrough, rotated);
  if (upstream.status === 401 && !rotated) clearSessionOnResponse(passthrough);

  return passthrough;
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
