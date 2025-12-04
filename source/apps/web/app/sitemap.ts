import type { MetadataRoute } from "next";
import { buildAbsoluteUrl } from "./seo/siteMetadata";
import { defaultLocale, supportedLocales } from "./i18n/languages";

export const dynamic = "force-static";
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl(),
      lastModified,
      changefreq: "weekly",
      priority: 1,
    },
    {
      url: buildAbsoluteUrl("/login"),
      lastModified,
      changefreq: "weekly",
      priority: 0.6,
    },
    {
      url: buildAbsoluteUrl("/sso/callback"),
      lastModified,
      changefreq: "weekly",
      priority: 0.4,
    },
  ];

  const routeGroups: { paths: string[]; priority: number }[] = [
    {
      paths: ["", "/about", "/contact", "/solutions", "/community", "/docs", "/support"],
      priority: 0.9,
    },
    {
      paths: ["/products", "/pricing", "/commerce-demo"],
      priority: 0.8,
    },
    {
      paths: ["/account"],
      priority: 0.6,
    },
  ];

  supportedLocales.forEach((lng) => {
    routeGroups.forEach(({ paths, priority }) => {
      paths.forEach((path) => {
        const urlPath = path ? `/${lng}${path}` : `/${lng}`;

        entries.push({
          url: buildAbsoluteUrl(urlPath),
          lastModified,
          changefreq: "weekly",
          priority: path === "" && lng === defaultLocale ? 1 : priority,
        });
      });
    });
  });

  return entries;
}
