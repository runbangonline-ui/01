import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig = {
  // ❌ 禁用 export（SSR 模式必须使用服务器渲染）
  // output: "export",

  // ❌ 禁用 trailingSlash（会破坏动态路由和 API）
  // trailingSlash: true,

  // ❌ 禁用静态图片模式（SSR 环境不需要）
  // images: { unoptimized: true },

  // ✔ 保持 TypeScript 容错（可选）
  typescript: { ignoreBuildErrors: true },

  // ✔ 支持 Turborepo externalDir
  experimental: { externalDir: true, disableOptimizedLoading: true },

  // ✔ 正常运行 SSR 的 Webpack alias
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
