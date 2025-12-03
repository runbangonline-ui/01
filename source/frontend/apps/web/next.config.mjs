import path from "path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 👉 强制静态导出（与 deploy_web.sh 配合）
  output: "export",

  // 👉 静态导出必须关闭 image 优化
  images: {
    unoptimized: true,
  },

  // 👉 静态多语言 或 HTML 导出尾部加 "/" 更稳（避免 404）
  trailingSlash: true,

  // 👉 保留你原来的配置
  experimental: {
    externalDir: true,     // 允许从 monorepo 外读取文件
  },

  webpack: (config) => {
    // 继续保留你之前的 shared alias
    config.resolve.alias["shared"] = path.resolve(
      __dirname,
      "../../packages/shared"
    );
    return config;
  },
};

export default nextConfig;
