import { NextRequest, NextResponse } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/constants";
import { canAccess, homeForRole } from "@/lib/auth/permissions";
import { API_BASE_URL, refreshViaAPI } from "@/lib/gateway/upstream";
import { sessionCookieOptions } from "@/lib/gateway/session-cookies";
import type { UserRead } from "@/types";
import type { TokenPair } from "@/lib/gateway/session-cookies";

const LOGIN_PATH = "/login";
const SIN_ACCESO = "/sin-acceso";

const PUBLIC_PATHS = ["/login", "/privacy", "/terms"] as const;

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/reports/:path*",
    "/events/:path*",
    "/users/:path*",
    "/visitors/:path*",
    "/access-points/:path*",
    "/readers/:path*",
    "/vehicles/:path*",
    "/vehicle-access/:path*",
    "/academic/:path*",
    "/groups/:path*",
    "/enrollments/:path*",
    "/attendance/:path*",
    "/ble-attendance/:path*",
    "/profile/:path*",
    "/sin-acceso",
  ],
};

async function fetchMe(accessToken: string): Promise<UserRead | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as UserRead;
  } catch {
    return null;
  }
}

function loginRedirect(req: NextRequest): NextResponse {
  const current = req.nextUrl.pathname;
  if (current === LOGIN_PATH) {
    return NextResponse.redirect(new URL(LOGIN_PATH, req.url));
  }
  const url = new URL(LOGIN_PATH, req.url);
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

function clearAndRedirect(req: NextRequest, target: string): NextResponse {
  const res = NextResponse.redirect(new URL(target, req.url));
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  return res;
}

function applyRotatedTokens(
  res: NextResponse,
  tokens: { access_token: string; refresh_token?: string },
): void {
  const opts = sessionCookieOptions();
  res.cookies.set(ACCESS_COOKIE, tokens.access_token, opts);
  if (tokens.refresh_token) {
    res.cookies.set(REFRESH_COOKIE, tokens.refresh_token, opts);
  }
}

export async function proxy(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  if (isPublicPath(pathname)) return NextResponse.next();

  const accessToken = req.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) return loginRedirect(req);

  let me = accessToken ? await fetchMe(accessToken) : null;
  let rotated: TokenPair | undefined;

  if (!me && refreshToken) {
    const fresh = await refreshViaAPI(refreshToken);
    if (fresh) {
      me = await fetchMe(fresh.access_token);
      if (me) rotated = fresh;
    }
  }

  if (!me) return clearAndRedirect(req, LOGIN_PATH);

  let res: NextResponse;
  if (pathname === SIN_ACCESO) {
    res = NextResponse.next();
  } else if (!canAccess(me.role, pathname)) {
    const home = homeForRole(me.role);
    res =
      home === pathname
        ? NextResponse.next()
        : NextResponse.redirect(new URL(home, req.url));
  } else {
    res = NextResponse.next();
  }

  if (rotated) applyRotatedTokens(res, rotated);
  return res;
}
