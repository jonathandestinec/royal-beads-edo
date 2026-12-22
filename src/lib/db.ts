import { neon } from "@neondatabase/serverless";

/**
 * The enquiries database (db/schema.sql). Server code only: the address lives in the DATABASE_URL
 * environment variable, set in Vercel, never in the repo.
 */
export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}
