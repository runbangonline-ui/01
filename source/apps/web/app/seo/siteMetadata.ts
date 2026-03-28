import type { Metadata } from "next";
import { siteConfig } from "../config/site";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.domain).replace(/\/$/, "");
export const siteMetadataBase = new URL(siteUrl);

export function buildAbsoluteUrl(path = "/") {
  return new URL(path, siteUrl).toString();
}

export const baseMetadata: Metadata = {
  metadataBase: siteMetadataBase,
  title: siteConfig.primaryTitle,
  description: siteConfig.primaryDescription,
  applicationName: siteConfig.companyName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteConfig.primaryTitle,
    description: siteConfig.primaryDescription,
    url: "/",
    siteName: siteConfig.companyName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.primaryTitle,
    description: siteConfig.primaryDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};
