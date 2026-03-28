import type { MetadataRoute } from "next";
import { buildAbsoluteUrl } from "./seo/siteMetadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const routes = ["/", "/about", "/products", "/why-us", "/contact", "/faq"];

  return routes.map((path, index) => ({
    url: buildAbsoluteUrl(path),
    lastModified,
    changefreq: path === "/" ? "weekly" : "monthly",
    priority: index === 0 ? 1 : 0.8,
  }));
}
