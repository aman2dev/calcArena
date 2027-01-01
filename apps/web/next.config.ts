import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@calcarena/ui", "@calcarena/math-engine"],
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

