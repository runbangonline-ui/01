import type { Metadata } from "next";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ClientErrorBoundary } from "../components/ClientErrorBoundary";
import { MonitoringBeacon } from "../components/MonitoringBeacon";
import { getDictionary } from "../i18n/getDictionary";
import { defaultLocale, resolveLocale, supportedLocales, type Locale } from "../i18n/languages";

const LazyWeChatServiceWidget = dynamic(
  () => import("../components/WeChatServiceWidget").then((mod) => mod.WeChatServiceWidget),
  {
    ssr: false,
    loading: () => null,
  },
);

const LazyAIAssistantLauncher = dynamic(
  () => import("../components/AIAssistantLauncher").then((mod) => mod.AIAssistantLauncher),
  {
    ssr: false,
    loading: () => null,
  },
);

const metadataBase = process.env.NEXT_PUBLIC_SITE_URL
  ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
  : new URL("https://www.rbjtglobal.com");

const languageAlternates: Record<string, string> = Object.fromEntries(
  supportedLocales.map((lng) => [lng, `/${lng}`]),
);
languageAlternates["x-default"] = `/${defaultLocale}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return supportedLocales.map((lng) => ({ lng }));
}

export async function generateMetadata({ params }: { params: { lng: string } }): Promise<Metadata> {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  const title = dict.hero_title ?? `RBJT Global (${lng})`;
  const description = dict.hero_desc ?? "Low-latency commerce infrastructure built for cross-border buyers.";

  return {
    metadataBase,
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

// EN: Per-locale layout, adds Navbar + Footer.
// ZH: 按语言的布局组件，增加导航和页脚。
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  return (
    <div data-locale={lng} className="relative min-h-screen bg-white text-slate-900">
      <div className="relative z-10">
        <Navbar lng={lng} dict={dict} />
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
