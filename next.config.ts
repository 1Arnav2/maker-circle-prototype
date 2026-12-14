import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A separate build folder lets e2e (E2E_PORT) build without touching a server already running from .next.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  devIndicators: false,
  // The client reads this at build time. Unset means demo mode: the cached Scope, no network.
  env: { NEXT_PUBLIC_DEMO_MODE: process.env.DEMO_MODE === "false" ? "false" : "true" },
  // Keep prefetched pages in the client cache for an hour so the demo
  // keeps working when the network drops after first load (PRD G5).
  experimental: {
    staleTimes: { dynamic: 3600, static: 3600 },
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
