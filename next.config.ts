import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page in Campus Connect depends on the signed-in user, so we render
  // dynamically per request instead of using Cache Components / prerendering.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
