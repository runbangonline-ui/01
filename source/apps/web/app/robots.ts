import type { MetadataRoute } from "next";
import { buildAbsoluteUrl, siteUrl } from "./seo/siteMetadata";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    host: siteUrl,
    sitemap: buildAbsoluteUrl("/sitemap.xml"),
  };
}
