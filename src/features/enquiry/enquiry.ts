/**
 * The enquiry's fields, checks and label. The form uses these for quick messages and the server runs
 * the same checks again before it saves anything.
 */

export type Values = { name: string; email: string; phone: string; eventDate: string; message: string };
export type FieldErrors = Partial<Record<keyof Values, string>>;

export const EMPTY: Values = { name: "", email: "", phone: "", eventDate: "", message: "" };

export const LIMITS: Record<keyof Values, number> = { name: 100, email: 200, phone: 40, eventDate: 10, message: 2000 };

export const LABELS = ["HOT", "WARM", "CHECK"] as const;
export type Label = (typeof LABELS)[number];

/** Keeps the known fields only, as trimmed text of a sensible length. */
export function tidy(input: unknown): Values {
  const from = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = { ...EMPTY };
  for (const key of Object.keys(EMPTY) as (keyof Values)[]) {
    const v = from[key];
    out[key] = typeof v === "string" ? v.replace(/\0/g, "").trim().slice(0, LIMITS[key]) : "";
  }
  return out;
}

const DAY = 24 * 60 * 60 * 1000;

/** Today in Benin City, as YYYY-MM-DD. */
export function today(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Whole days from one YYYY-MM-DD to another, or null when the date isn't a real one. */
export function daysUntil(date: string, from: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const t = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== date) return null;
  return Math.round((t - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

export function check(v: Values, hasSubject: boolean, from: string = today()): FieldErrors {
  const errors: FieldErrors = {};
  if (!v.name) errors.name = "Please add your name.";
  if (!v.email) errors.email = "Please add your email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = "This email looks unfinished.";
  if (v.eventDate) {
    const days = daysUntil(v.eventDate, from);
    if (days === null) errors.eventDate = "Please pick a full date.";
    // One day of slack: it can still be yesterday for a visitor in the US.
    else if (days < -1) errors.eventDate = "That date has passed.";
    else if (days > 3650) errors.eventDate = "Please check the year.";
  }
  if (!v.message && !hasSubject) errors.message = "Tell us what you’d like to ask about.";
  return errors;
}

/**
 * Sorts an enquiry for the dashboard, by rule:
 * - CHECK: the event is less than 3 weeks away, so a person must handle it (docs/RULES.md, C2)
 * - HOT: they built a set, or gave an event date
 * - WARM: everything else
 */
export function labelFor(v: Values, subjectId: string, from: string = today()): Label {
  const days = v.eventDate ? daysUntil(v.eventDate, from) : null;
  if (days !== null && days < 21) return "CHECK";
  if (days !== null || subjectId.startsWith("set:")) return "HOT";
  return "WARM";
}
