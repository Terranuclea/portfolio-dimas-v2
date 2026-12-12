import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath: "/portfolio-dimas-v2",
  trailingSlash: true,
};

export default nextConfig;
