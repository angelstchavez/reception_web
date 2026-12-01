import { NextRequest, NextResponse } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/constants";
import { isAllowed } from "@/lib/gateway/allowlist";
import {
  clearSessionOnResponse,
  setSessionOnResponse,
} from "@/lib/gateway/session-cookies";
import { API_BASE_URL, callWithRefreshRetry } from "@/lib/gateway/upstream";

type Ctx = { params: Promise<{ path: string[] }> };

async function forwardAuth(
  req: NextRequest,
  kind: "login" | "refresh",
): Promise<NextResponse> {
  const incomingContentType = req.headers.get("content-type") ?? "";
  const rawBody = await req.text();

  let form: URLSearchParams;

  if (
    incomingContentType.includes("application/json") ||
    (rawBody && rawBody.trim().startsWith("{"))
  ) {
    let parsed: Record<string, unknown>;
    try {
      parsed = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json(
        { detail: "Body JSON inválido" },
        { status: 400 },
      );
    }

    form = new URLSearchParams();
    if (kind === "login") {
      form.set("username", String(parsed.email ?? parsed.username ?? ""));
      form.set("password", String(parsed.password ?? ""));
    } else {
      form.set("refresh_token", String(parsed.refresh_token ?? ""));
    }
  } else if (
    incomingContentType.includes("application/x-www-form-urlencoded")
  ) {
    form = new URLSearchParams(rawBody);
  } else {
    return NextResponse.json(
      {
        detail: `Content-Type no soportado: ${incomingContentType || "(vacío)"}`,
      },
      { status: 415 },
    );
  }

  // ← esto aparece en la terminal de `bun run dev`
  console.log("[gateway/auth]", {
    kind,
    incomingContentType,
    sentTo: `${API_BASE_URL}/auth/${kind}`,
    form: form.toString(),
  });

  const upstream = await fetch(`${API_BASE_URL}/auth/${kind}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
    cache: "no-store",
  });

  const text = await upstream.text();
  console.log(
    "[gateway/auth] status:",
    upstream.status,
    "body:",
    text.slice(0, 200),
  );

  const res = new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type":
        upstream.headers.get("content-type") ?? "application/json",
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
    const form = new URLSearchParams();
    if (refreshToken) form.set("refresh_token", refreshToken);

    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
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

  if (path === "auth/login" && method === "POST")
    return forwardAuth(req, "login");
  if (path === "auth/refresh" && method === "POST")
    return forwardAuth(req, "refresh");
  if (path === "auth/logout" && method === "POST") return forwardLogout(req);

  const accessToken = req.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;

  if (!accessToken) {
    return NextResponse.json({ detail: "No autenticado" }, { status: 401 });
  }

  const bodyText =
    method === "GET" || method === "HEAD" ? undefined : await req.text();

  const { response: upstream, rotated } = await callWithRefreshRetry({
    path,
    method,
    body: bodyText,
    accessToken,
    refreshToken,
  });

  const passthrough = new NextResponse(await upstream.text(), {
    status: upstream.status,
    headers: {
      "Content-Type":
        upstream.headers.get("content-type") ?? "application/json",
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
