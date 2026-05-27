import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, computeAuthToken, getSitePassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const password = String(form.get("password") ?? "").trim();
  const next = String(form.get("next") ?? "/");
  const expected = getSitePassword();

  if (!expected) {
    return NextResponse.json(
      { ok: false, error: "SITE_PASSWORD not configured on the server." },
      { status: 500 },
    );
  }

  if (password !== expected) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("error", "1");
    if (next) url.searchParams.set("next", next);
    return NextResponse.redirect(url, { status: 303 });
  }

  const token = await computeAuthToken(expected);
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const res = NextResponse.redirect(new URL(safeNext, req.nextUrl.origin), { status: 303 });
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
