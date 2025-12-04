import type { Metadata } from "next";
import { defaultLocale, supportedLocales } from "../app/i18n/languages";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.rbjtglobal.com").replace(/\/$/, "");

export const siteMetadataBase = new URL(siteUrl);

export const languageAlternates: Record<string, string> = Object.fromEntries(
  supportedLocales.map((lng) => [lng, `/${lng}`]),
);
languageAlternates["x-default"] = `/${defaultLocale}`;

export function buildAbsoluteUrl(path = "/") {
  return new URL(path, siteUrl).toString();
}

export const baseMetadata: Metadata = {
  metadataBase: siteMetadataBase,
  title: "RBJT Global • Borderless Commerce Infrastructure",
  description: "Fast, resilient infrastructure for cross-border buyers and operators, built with Google-friendly defaults.",
  keywords: [
    "RBJT Global",
    "cross-border",
    "commerce platform",
    "B2B infrastructure",
    "low latency",
    "international buyers",
  ],
  applicationName: "RBJT Global",
  alternates: {
    canonical: "/",
    languages: languageAlternates,
  },
  openGraph: {
    title: "RBJT Global • Borderless Commerce Infrastructure",
    description:
      "Low-latency, secure commerce rails with localized experiences that search engines can understand and trust.",
    url: "/",
    siteName: "RBJT Global",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RBJT Global • Borderless Commerce Infrastructure",
    description: "Commerce experiences tuned for speed, clarity, and Google-first discoverability.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};
