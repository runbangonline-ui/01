import type { Metadata } from "next";

import { defaultLocale, supportedLocales } from "../i18n/languages";

const siteMetadata = {
  title: "RBJT Global | Industrial Supply Chain Platform",
  description:
    "RBJT Global provides international industrial supply chain, wiring harness solutions, connectors, OEM/ODM service for global B2B clients.",
  keywords: ["industrial", "connector", "harness", "OEM", "B2B", "RBJT"],
  siteUrl: "https://rbjtglobal.com",
};

export default siteMetadata;

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? siteMetadata.siteUrl).replace(/\/$/, "");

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
  title: siteMetadata.title,
  description: siteMetadata.description,
  keywords: siteMetadata.keywords,
  applicationName: "RBJT Global",
  alternates: {
    canonical: "/",
    languages: languageAlternates,
  },
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: "/",
    siteName: "RBJT Global",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteMetadata.title,
    description: siteMetadata.description,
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
