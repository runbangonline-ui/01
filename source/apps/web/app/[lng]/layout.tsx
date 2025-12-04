import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ClientErrorBoundary } from "../components/ClientErrorBoundary";
import { MonitoringBeacon } from "../components/MonitoringBeacon";

import { getDictionary } from "../i18n/getDictionary";
import { defaultLocale, resolveLocale, supportedLocales, type Locale } from "../i18n/languages";

import {
  LazyWeChatServiceWidget,
  LazyAIAssistantLauncher,
} from "../components/ClientWidgets.client";

import {
  baseMetadata,
  languageAlternates,
  siteMetadataBase
} from "../seo/siteMetadata";

// 禁止动态参数
export const dynamicParams = false;

// 静态构建多语言页面
export function generateStaticParams() {
  return supportedLocales.map((lng) => ({ lng }));
}

// 动态生成 metadata
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const lng: Locale = resolveLocale(resolvedParams?.lng);
  const dict = await getDictionary(lng);

  const title = dict.hero_title ?? `RBJT Global (${lng})`;
  const description = dict.hero_desc ?? "Low-latency commerce infrastructure built for cross-border buyers.";

  return {
    ...baseMetadata,
    metadataBase: siteMetadataBase,
    title,
    description,
    alternates: {
      canonical: `/${lng}`,
      languages: languageAlternates,
    },
    openGraph: {
      title,
      description,
      url: `/${lng}`,
      siteName: "RBJT Global",
      locale: lng,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

// 每语言 Layout
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const resolvedParams = await params;
  const lng: Locale = resolveLocale(resolvedParams?.lng);
  const dict = await getDictionary(lng);

  return (
    <div data-locale={lng} className="relative min-h-screen bg-white text-slate-900">
      <div className="relative z-10">
        <Navbar lng={lng} dict={dict} />

        {/* 这两个组件已移至 Client Component 文件，避免 ssr:false 报错 */}
        <LazyWeChatServiceWidget dict={dict} />
        <LazyAIAssistantLauncher locale={lng} dict={dict} />

        <ClientErrorBoundary
          title="We hit a snag"
          description="The content did not load as expected. Please retry or contact support."
          ctaLabel="Retry"
        >
          <main className="pt-20 md:pt-24">{children}</main>
        </ClientErrorBoundary>

        <MonitoringBeacon />
        <Footer dict={dict} />
      </div>
    </div>
  );
}
