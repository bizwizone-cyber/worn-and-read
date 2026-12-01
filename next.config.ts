import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static output so the same build deploys to Vercel, Netlify,
  // Cloudflare Pages, or any host that can serve the `out` directory.
  output: "export",
  images: {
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
