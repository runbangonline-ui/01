import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: true },

  // ✅ 修复跳转白屏问题 — 添加 i18n 配置
  i18n: {
    locales: ["en", "zh"],
    defaultLocale: "en",
    localeDetection: false, // ← 关键：关闭浏览器语言探测，彻底去掉“Redirecting...”页面
  },

  experimental: { externalDir: true },

  webpack: (config) => {
    const root = path.resolve(__dirname, "../../");
    const appRoot = __dirname;

    config.resolve.alias = {
      ...config.resolve.alias,

      "@api": path.join(root, "packages/api"),
      "@auth": path.join(root, "packages/auth"),
      "@config": path.join(root, "packages/config"),
      "@hooks": path.join(root, "packages/hooks"),
      "@i18n": path.join(root, "packages/i18n"),
      "@shared": path.join(root, "packages/shared"),
      "@ui": path.join(root, "packages/ui"),
      "@utils": path.join(root, "packages/utils"),

      "@": path.join(appRoot, "app"),
      "@/app": path.join(appRoot, "app"),
      "@/components": path.join(appRoot, "app/components"),
      "@/lib": path.join(appRoot, "lib"),
      "@/types": path.join(appRoot, "types"),
    };

    return config;
  },
};

export default nextConfig;
