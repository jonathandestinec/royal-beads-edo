import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every public page is still prerendered as static HTML. The only server code is the
  // dashboard sign-in (src/proxy.ts, src/app/api): credentials live in Vercel env vars.
  images: {
    // Images are served as-is.
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
