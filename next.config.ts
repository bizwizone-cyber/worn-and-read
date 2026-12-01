import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") || "";

const nextConfig: NextConfig = {
  // Fully static output so the same build deploys to GitHub Pages, Vercel,
  // Netlify, or Cloudflare Pages.
  output: "export",
  // GitHub Pages serves a directory's index.html. Trailing slashes match that.
  trailingSlash: true,
  // Empty at the host root (a custom domain). Set to /worn-and-read for the project site.
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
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
