import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root: a package-lock.json in the parent folder
  // otherwise makes Next.js pick the wrong workspace root.
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    qualities: [75, 90, 100],
  },
};

export default nextConfig;
