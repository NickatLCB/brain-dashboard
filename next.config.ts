import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.*.*"],
  output: "standalone",
  serverExternalPackages: ["gray-matter"],
};

export default nextConfig;
