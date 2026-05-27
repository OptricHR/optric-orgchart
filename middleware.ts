import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_COOKIE,
  computeAuthToken,
  getSitePassword,
  isAuthEnabled,
  timingSafeEqual,
} from "@/lib/auth";

const PUBLIC_PATHS = [
  "/login",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/cron/sync",
];

export async function middleware(req: NextRequest) {
  if (!isAuthEnabled()) return NextResponse.next();

  const { pathname } = req.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  const cookie = req.cookies.get(AUTH_COOKIE)?.value;
  if (cookie) {
    const sitePassword = getSitePassword();
    if (sitePassword) {
      const expected = await computeAuthToken(sitePassword);
      if (timingSafeEqual(cookie, expected)) {
        return NextResponse.next();
      }
    }
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
