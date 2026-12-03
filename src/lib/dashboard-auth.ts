/**
 * Sign-in for the enquiries dashboard. The username and password live only in the
 * DASHBOARD_USER and DASHBOARD_PASSWORD environment variables (set in Vercel), never in the repo.
 * If either is missing, nobody can sign in, so the dashboard stays locked.
 *
 * A signed-in browser holds a cookie "<expiry>.<signature>". The signature is an HMAC of the
 * expiry, keyed by the credentials, so changing the password signs everyone out.
 */
export const SESSION_COOKIE = "rbe_dashboard";
export const SESSION_SECONDS = 60 * 60 * 8; // 8 hours

const encoder = new TextEncoder();

function credentials(): { user: string; password: string } | null {
  const user = process.env.DASHBOARD_USER ?? "";
  const password = process.env.DASHBOARD_PASSWORD ?? "";
  return user && password ? { user, password } : null;
}

async function sign(value: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const mac = await crypto.subtle.sign("HMAC", k, encoder.encode(value));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two strings in time that doesn't depend on where they first differ. */
function sameText(a: string, b: string): boolean {
  const x = encoder.encode(a);
  const y = encoder.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export function checkLogin(user: string, password: string): boolean {
  const c = credentials();
  if (!c) return false;
  // Check both, always, so a wrong username takes as long as a wrong password.
  const userOk = sameText(user.trim(), c.user);
  const passOk = sameText(password, c.password);
  return userOk && passOk;
}

export async function createSession(): Promise<string> {
  const c = credentials();
  if (!c) throw new Error("Dashboard sign-in is not set up");
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return `${expires}.${await sign(String(expires), `${c.user}:${c.password}`)}`;
}

export async function isValidSession(token: string | undefined): Promise<boolean> {
  const c = credentials();
  if (!c || !token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || Number(expires) < Date.now() / 1000) return false;
  return sameText(signature, await sign(expires, `${c.user}:${c.password}`));
}
