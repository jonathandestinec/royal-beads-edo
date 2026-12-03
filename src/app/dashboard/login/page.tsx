import type { Metadata } from "next";
import { Wordmark } from "@/components/brand/Wordmark";

export const metadata: Metadata = {
  title: "Staff sign-in | Royal Beads Edo",
  description: "Sign in to the Royal Beads Edo enquiries dashboard.",
  robots: { index: false, follow: false },
};

export default async function DashboardLoginPage({ searchParams }: PageProps<"/dashboard/login">) {
  const { error } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-night px-4 py-16">
      <div className="w-full max-w-[380px]">
        <Wordmark size={30} variant="caps" className="text-cream" />
        <h1 className="soft m-0 mt-3 font-display text-[clamp(28px,7vw,38px)] leading-none text-paper">Staff sign-in</h1>
        <p className="m-0 mt-2 text-[14px] text-muted">The enquiries dashboard is for the Royal Beads Edo team.</p>

        <form method="post" action="/api/login" className="mt-7 space-y-4">
          {error && (
            <p role="alert" className="m-0 rounded-lg bg-maroon/60 px-4 py-3 text-[14px] text-sand">
              That username and password don&rsquo;t match. Try again.
            </p>
          )}
          <label className="block">
            <span className="text-[13px] text-sand">Username</span>
            <input
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              required
              className="mt-1.5 w-full rounded-lg bg-espresso px-3.5 py-3 text-[16px] text-paper ring-1 ring-saoky outline-none focus:ring-coral"
            />
          </label>
          <label className="block">
            <span className="text-[13px] text-sand">Password</span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-1.5 w-full rounded-lg bg-espresso px-3.5 py-3 text-[16px] text-paper ring-1 ring-saoky outline-none focus:ring-coral"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-coral px-5 py-3 text-[15px] font-medium text-paper hover:bg-coral-soft"
          >
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
