import { DASHBOARD_CSV_URL } from "@/config/site";

/**
 * The dashboard's data feed. Only signed-in browsers reach it (see src/proxy.ts).
 * The sheet is read here on the server, so the sheet's link never reaches the browser.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  if (!DASHBOARD_CSV_URL) return new Response("The enquiries sheet is not linked yet", { status: 503 });
  let res: Response;
  try {
    res = await fetch(DASHBOARD_CSV_URL, { cache: "no-store" });
  } catch {
    return new Response("Could not reach the sheet", { status: 502 });
  }
  if (!res.ok) return new Response(`The sheet answered ${res.status}`, { status: 502 });
  return new Response(await res.text(), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
