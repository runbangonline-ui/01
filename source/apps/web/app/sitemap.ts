// Updated by Codex – Static Export Compatibility Fix v1.0
import type { MetadataRoute } from "next";
import { buildAbsoluteUrl } from "../seo/siteMetadata";
import { defaultLocale, supportedLocales } from "./i18n/languages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl(),
      lastModified,
      changefreq: "weekly",
      priority: 1,
    },
  ];

  supportedLocales.forEach((lng) => {
    entries.push({
      url: buildAbsoluteUrl(`/${lng}`),
      lastModified,
      changefreq: "weekly",
      priority: lng === defaultLocale ? 1 : 0.8,
    });
  });

  return entries;
}
