import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  poweredByHeader: false,
  // Pages from the old accessphs.com that no longer exist, sent permanently to the nearest live page
  // so search rankings and old links carry over.
  async redirects() {
    return [
      { source: "/products/access-billing", destination: "/products", permanent: true },
      { source: "/products/access-telemedicine", destination: "/products", permanent: true },
      { source: "/newsroom/pharmacy-billing-integration", destination: "/newsroom", permanent: true },
      { source: "/newsroom/access-telemedicine-launch", destination: "/newsroom", permanent: true },
    ];
  },
  // Lets phones on the same Wi-Fi open the dev server by IP (e.g. http://192.168.1.20:3100). Without this,
  // Next.js blocks its dev scripts and image route for other hosts, so photos and scroll effects fail on the phone.
  // Development only; it has no effect on production builds.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  partialPrefetching: true,
  images: {
    // Stock photography (see src/content/photos.ts). Remove once replaced with self-hosted Access PHS photos.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-*" }],
  },
  turbopack: {
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
