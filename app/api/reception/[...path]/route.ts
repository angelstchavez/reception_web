import { NextRequest, NextResponse } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/constants";
import { isWebRole } from "@/lib/auth/permissions";
import { isAllowed } from "@/lib/gateway/allowlist";
import {
  clearSessionOnResponse,
  setSessionOnResponse,
} from "@/lib/gateway/session-cookies";
import { API_BASE_URL, callWithRefreshRetry } from "@/lib/gateway/upstream";
import type { UserRead } from "@/types";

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

const WEB_ONLY_ADMIN_MESSAGE =
  "El panel web es solo para administración. Usa la aplicación móvil.";

/**
 * El panel web es administrativo: un rol sin acceso web (guardia, profesor, estudiante,
 * visitante) no debe obtener sesión aquí, ni siquiera con credenciales válidas. Se decide en
 * el servidor, con el rol real que devuelve el backend (`/auth/me`), nunca con la UI.
 * Falla cerrado: si no se puede comprobar el rol, no se crea la sesión.
 */
async function rejectIfNotWebRole(
  tokens: { access_token: string; refresh_token?: string },
  forwardedFor: string | null,
): Promise<NextResponse | null> {
  const headers: Record<string, string> = { Authorization: `Bearer ${tokens.access_token}` };
  if (forwardedFor) headers["X-Forwarded-For"] = forwardedFor;

  let role: UserRead["role"] | null = null;
  try {
    const me = await fetch(`${API_BASE_URL}/auth/me`, { headers, cache: "no-store" });
    if (me.ok) role = ((await me.json()) as UserRead).role;
  } catch {
    /* sin rol verificable: se deniega */
  }
  if (role && isWebRole(role)) return null;

  // Revoca el refresh recién emitido para no dejar una sesión huérfana en el backend.
  if (tokens.refresh_token) {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: tokens.refresh_token }),
      cache: "no-store",
    }).catch(() => undefined);
  }
  return NextResponse.json({ detail: WEB_ONLY_ADMIN_MESSAGE }, { status: 403 });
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

  const forwardedFor = req.headers.get("x-forwarded-for");
  // El panel nunca lleva tarjeta NFC: `issue_card_credential=false` evita que un login web
  // consuma (y descarte) la credencial de un solo uso que el usuario necesita en la app.
  const loginQuery = kind === "login" ? "?issue_card_credential=false" : "";
  const upstream = await fetch(`${API_BASE_URL}/auth/${kind}${loginQuery}`, {
    method: "POST",
    headers: {
      "Content-Type":
        kind === "login"
          ? "application/x-www-form-urlencoded"
          : "application/json",
      ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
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
      if (tokens.access_token) {
        if (kind === "login") {
          const denied = await rejectIfNotWebRole(tokens, forwardedFor);
          if (denied) return denied;
        }
        setSessionOnResponse(res, tokens);
      }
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
    forwardedFor: req.headers.get("x-forwarded-for"),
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
