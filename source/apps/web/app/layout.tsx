// Updated by Codex – Static Export Compatibility Fix v1.0
import "../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { baseMetadata } from "../seo/siteMetadata";

export const metadata: Metadata = baseMetadata;
export const dynamic = "force-static";

// 根布局仅负责设置 html / body 结构，语言页面在 [lng]/layout.tsx 内部渲染导航与内容。
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">{children}</body>
    </html>
  );
}
