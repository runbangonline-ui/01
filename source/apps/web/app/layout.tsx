// source/apps/web/app/layout.tsx

import "../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { baseMetadata } from "./seo/siteMetadata";

const organizationJsonLd = {
  "@context": "https://schema.org/",
  "@type": "Organization",
  name: "RBJT Global",
  url: "https://rbjtglobal.com",
  logo: "https://rbjtglobal.com/logo.png",
  sameAs: ["https://www.facebook.com/", "https://www.linkedin.com/"],
};

// 根级别的站点元数据（其余 per-locale 由 app/[lng]/layout.tsx 处理）
export const metadata: Metadata = {
  ...baseMetadata,
  title: "RBJT Global – Multi-region commerce cloud",
  description: "Cross-border B2B commerce infrastructure.",
  alternates: {
    canonical: "https://rbjtglobal.com/en/",
    languages: {
      en: "https://rbjtglobal.com/en/",
      zh: "https://rbjtglobal.com/zh/",
      es: "https://rbjtglobal.com/es/",
      fr: "https://rbjtglobal.com/fr/",
      de: "https://rbjtglobal.com/de/",
      ar: "https://rbjtglobal.com/ar/",
      pt: "https://rbjtglobal.com/pt/",
      ko: "https://rbjtglobal.com/ko/",
      ja: "https://rbjtglobal.com/ja/",
      "x-default": "https://rbjtglobal.com/en/",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
