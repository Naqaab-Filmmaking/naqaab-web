import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      // YouTube thumbnails for films that have no poster yet
      { protocol: "https", hostname: "i.ytimg.com" },
      // Images uploaded in Naqaab Studio (Sanity image CDN)
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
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
