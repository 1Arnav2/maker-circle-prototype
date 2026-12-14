import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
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
