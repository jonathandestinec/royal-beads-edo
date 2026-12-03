import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/dashboard-auth";

export async function POST(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/dashboard/login", request.url), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
