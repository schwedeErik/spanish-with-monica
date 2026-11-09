import type { NextConfig } from "next";

// Custom domains (and most hosts) serve from "/".
// Only set BASE_PATH when you need a subpath, e.g. BASE_PATH=/spanish-with-monica
const basePath = (process.env.BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  ...(basePath
    ? {
        basePath,
        assetPrefix: `${basePath}/`,
      }
    : {}),
  // Client components need this — next/image does not always prefix public/ paths
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
