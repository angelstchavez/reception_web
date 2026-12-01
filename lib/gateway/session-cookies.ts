import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/constants";

export type TokenPair = {
  access_token: string;
  refresh_token?: string;
};

export function sessionCookieOptions() {
  const secure = process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE !== "false"
    : process.env.NODE_ENV === "production";

  return {
    httpOnly: true as const,
    secure,
    sameSite: "lax" as const,
    path: "/",
  };
}

export async function setSession(tokens: TokenPair): Promise<void> {
  const jar = await cookies();
  const opts = sessionCookieOptions();
  jar.set(ACCESS_COOKIE, tokens.access_token, opts);
  if (tokens.refresh_token) {
    jar.set(REFRESH_COOKIE, tokens.refresh_token, opts);
  }
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

export function setSessionOnResponse(
  res: NextResponse,
  tokens: TokenPair,
): NextResponse {
  const opts = sessionCookieOptions();
  res.cookies.set(ACCESS_COOKIE, tokens.access_token, opts);
  if (tokens.refresh_token) {
    res.cookies.set(REFRESH_COOKIE, tokens.refresh_token, opts);
  }
  return res;
}

export function clearSessionOnResponse(res: NextResponse): NextResponse {
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  return res;
}
