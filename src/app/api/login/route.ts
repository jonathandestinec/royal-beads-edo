import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, SESSION_SECONDS, checkLogin, createSession } from "@/lib/dashboard-auth";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const user = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");

  if (!checkLogin(user, password)) {
    return NextResponse.redirect(new URL("/dashboard/login?error=1", request.url), 303);
  }

  const res = NextResponse.redirect(new URL("/dashboard", request.url), 303);
  res.cookies.set(SESSION_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}
