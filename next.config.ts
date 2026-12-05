import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/hint": ["./data/questions/**/*", "./data/answers/**/*"],
    "/api/check": ["./data/questions/**/*", "./data/answers/**/*"],
  },
};

export default nextConfig;
