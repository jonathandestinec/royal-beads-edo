import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { check, labelFor, tidy } from "@/features/enquiry/enquiry";
import { readSubject, subjectText } from "@/features/enquiry/subject";
import { db } from "@/lib/db";

/**
 * Saves an enquiry from the Enquire form. It only ever writes: reading enquiries needs the dashboard
 * sign-in (src/app/api/enquiries).
 *
 * Spam protection, with no outside service: requests must come from this site, a hidden field that
 * people never see must be empty, the form must have been open for a moment, and each sender and the
 * whole site have a limit.
 */
const MAX_BODY = 12_000;
const MIN_OPEN_MS = 1500;
const PER_SENDER = 5; // in 10 minutes
const PER_SITE = 60; // in an hour

const fail = (status: number, extra: object = {}) => NextResponse.json({ ok: false, ...extra }, { status });

export async function POST(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415);

  const text = await request.text();
  if (text.length > MAX_BODY) return fail(413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") return fail(400);
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400);
  }

  // A filled hidden field is a bot: answer as usual, save nothing.
  if (body.extra) return NextResponse.json({ ok: true });
  if (typeof body.openMs !== "number" || body.openMs < MIN_OPEN_MS) return fail(429);

  const subject = readSubject(typeof body.about === "string" ? body.about : "");
  const values = tidy(body);
  const errors = check(values, Boolean(subject));
  if (Object.keys(errors).length) return fail(422, { errors });

  try {
    const sql = db();
    const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
    // One-way and keyed, so the stored value can't be turned back into an address.
    const sender = createHash("sha256").update(`${process.env.DATABASE_URL}|${address.trim()}`).digest("hex");

    await sql`UPDATE enquiries SET sender = NULL WHERE sender IS NOT NULL AND created_at < now() - interval '1 day'`;
    const [recent] = await sql`
      SELECT count(*) FILTER (WHERE sender = ${sender} AND created_at > now() - interval '10 minutes')::int AS mine,
             count(*)::int AS everyone
      FROM enquiries WHERE created_at > now() - interval '1 hour'`;
    if (recent.mine >= PER_SENDER || recent.everyone >= PER_SITE) return fail(429);

    await sql`
      INSERT INTO enquiries (name, email, phone, event_date, message, about, label, sender)
      VALUES (${values.name}, ${values.email}, ${values.phone}, ${values.eventDate || null}, ${values.message},
              ${subject ? subjectText(subject) : ""}, ${labelFor(values, subject?.id ?? "")}, ${sender})`;
    // To alert someone about a new enquiry later, do it here, after it is saved.
    return NextResponse.json({ ok: true });
  } catch (err) {
    // The message only: never log what the visitor typed.
    console.error("Enquiry not saved:", err instanceof Error ? err.message : "unknown error");
    return fail(500);
  }
}
