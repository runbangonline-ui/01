import "../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { baseMetadata } from "./seo/siteMetadata";

export const metadata: Metadata = {
  ...baseMetadata,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
