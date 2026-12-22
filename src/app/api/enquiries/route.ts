import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, isValidSession } from "@/lib/dashboard-auth";
import { db } from "@/lib/db";

/**
 * The dashboard's data feed. src/proxy.ts already turns away anyone who isn't signed in; this checks
 * again, so the enquiries stay private even if the proxy's list of paths ever changes.
 */
export const dynamic = "force-dynamic";

const PRIVATE = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  if (!(await isValidSession(request.cookies.get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ error: "Sign in to see enquiries" }, { status: 401, headers: PRIVATE });
  }
  try {
    const rows = await db()`
      SELECT id::text AS id, created_at AS "createdAt", name, email, phone, event_date::text AS "eventDate",
             message, about, label
      FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 500`;
    return NextResponse.json(rows, { headers: PRIVATE });
  } catch (err) {
    console.error("Enquiries not read:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json({ error: "Could not reach the enquiries" }, { status: 502, headers: PRIVATE });
  }
}
