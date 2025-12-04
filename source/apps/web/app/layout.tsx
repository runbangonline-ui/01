// source/apps/web/app/layout.tsx

import "../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { baseMetadata } from "./seo/siteMetadata";

// 根级别的站点元数据（其余 per-locale 由 app/[lng]/layout.tsx 处理）
export const metadata: Metadata = {
  ...baseMetadata,
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
