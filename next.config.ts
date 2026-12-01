import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Set by `next upgrade --agent=security` (16.4.0 → 16.4.6).
    agentUpgrade: "security",
  },
  // Detail pages live at /products/[id]; send the bare paths to a sample product until a listing page exists.
  async redirects() {
    return [
      { source: "/product", destination: "/products/2", permanent: false },
      { source: "/products", destination: "/products/2", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        // `as: "*.css"` would turn CSS Modules into global CSS (no class exports)
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // DESIGN.md is imported as a string by /design
      "*.md": { type: "text" },
      // openapi.yaml is imported as a string by /docs
      "*.yaml": { type: "text" },
    },
  },
};

export default nextConfig;
