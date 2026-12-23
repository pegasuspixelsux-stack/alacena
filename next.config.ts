import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Vercel's image optimizer answers 402 once the plan's quota is used up, so photos are served as files.
  images: { unoptimized: true },
  redirects: async () => [{ source: "/descargar-app", destination: "/instalar-app", permanent: true }],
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
