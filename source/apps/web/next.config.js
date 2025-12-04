import path from "path";

const nextConfig = {
  experimental: { externalDir: true },
  webpack: (config) => config,
  turbopack: false,
  images: { unoptimized: true },
  trailingSlash: true
};

export default nextConfig;
