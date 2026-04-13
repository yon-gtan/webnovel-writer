import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dl.ndl.go.jp",
        pathname: "/api/iiif/**",
      },
      {
        protocol: "https",
        hostname: "ndlsearch.ndl.go.jp",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
