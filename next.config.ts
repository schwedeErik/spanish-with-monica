import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Custom domains (and most hosts) serve from "/".
// Only set BASE_PATH when you need a subpath, e.g. BASE_PATH=/spanish-with-monica
const basePath = (process.env.BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig = (phase: string): NextConfig => ({
  // Published as plain files. Only `npm run dev` also runs the *.dev.ts files, which
  // hold the local copy of the blog service.
  ...(phase === PHASE_DEVELOPMENT_SERVER
    ? { pageExtensions: ["tsx", "ts", "dev.ts"] }
    : { output: "export", pageExtensions: ["tsx", "ts"] }),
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
});

export default nextConfig;
