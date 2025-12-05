import { NextResponse } from "next/server";

import { buildAbsoluteUrl } from "@/app/seo/siteMetadata";
import { listProducts } from "@/lib/server";
import { getLatestDateIso, normalizeSlug } from "@/lib/server/sitemap-utils";
import { defaultLocale, isLocale, supportedLocales } from "@/i18n/languages";
import type { Product } from "@/types/product";

const PRODUCTS_PER_SITEMAP = 500;

export const dynamic = "force-static";
export const revalidate = 900;

function buildAlternateLinks(paths: Record<string, string>) {
  const entries = Object.entries(paths)
    .filter(([, href]) => Boolean(href))
    .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`)
    .join("\n");

  return entries ? `\n${entries}` : "";
}

function renderUrlSet(urls: {
  loc: string;
  lastmod?: string;
  alternates?: Record<string, string>;
}[]) {
  const body = urls
    .map((url) => {
      const lastmod = url.lastmod ?? new Date().toISOString();
      const alternateBlock = url.alternates ? buildAlternateLinks(url.alternates) : "";

      return `  <url>\n    <loc>${url.loc}</loc>${alternateBlock}\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>`;
}

function renderSitemapIndex(items: { loc: string; lastmod?: string }[]) {
  const body = items
    .map((item) => {
      const lastmod = item.lastmod ?? new Date().toISOString();
      return `  <sitemap>\n    <loc>${item.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>`;
}

function xmlResponse(payload: string) {
  return new NextResponse(payload, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=900, stale-while-revalidate=300",
    },
  });
}

function notFoundResponse() {
  return new NextResponse("Not Found", { status: 404 });
}

function buildProductPath(slug: string, locale: string) {
  return `/${locale}/product/${encodeURIComponent(slug)}`;
}

async function buildIndex() {
  const products = await listProducts();
  const lastmod = getLatestDateIso(products.map((item) => item.updatedAt)) ?? new Date().toISOString();
  const pagesPerLocale = Math.ceil(products.length / PRODUCTS_PER_SITEMAP);

  const entries: { loc: string; lastmod?: string }[] = [
    { loc: buildAbsoluteUrl("/sitemap.xml"), lastmod },
  ];

  if (pagesPerLocale > 0) {
    supportedLocales.forEach((lng) => {
      for (let page = 1; page <= pagesPerLocale; page += 1) {
        entries.push({
          loc: buildAbsoluteUrl(`/sitemap-products-${lng}-${page}.xml`),
          lastmod,
        });
      }
    });
  }

  return xmlResponse(renderSitemapIndex(entries));
}

async function buildBaseSitemap() {
  const lastmod = new Date().toISOString();
  const baseAlternates = Object.fromEntries(
    supportedLocales.map((lng) => [lng, buildAbsoluteUrl(`/${lng}`)]),
  );
  baseAlternates["x-default"] = buildAbsoluteUrl(`/${defaultLocale}`);

  const productAlternates = Object.fromEntries(
    supportedLocales.map((lng) => [lng, buildAbsoluteUrl(`/${lng}/products`)]),
  );
  productAlternates["x-default"] = buildAbsoluteUrl(`/${defaultLocale}/products`);

  const urls = [
    {
      loc: buildAbsoluteUrl(),
      lastmod,
      alternates: baseAlternates,
    },
    {
      loc: buildAbsoluteUrl(`/${defaultLocale}`),
      lastmod,
      alternates: baseAlternates,
    },
    ...supportedLocales.map((lng) => ({
      loc: buildAbsoluteUrl(`/${lng}/products`),
      lastmod,
      alternates: productAlternates,
    })),
  ];

  return xmlResponse(renderUrlSet(urls));
}

function parseProductRequest(slug: string) {
  const match = /^sitemap-products-([a-z]{2})-(\d+)$/.exec(slug);
  if (!match) return null;

  const [, localeCandidate, pageCandidate] = match;
  if (!isLocale(localeCandidate)) return null;

  const page = Number.parseInt(pageCandidate, 10);
  if (!Number.isFinite(page) || page < 1) return null;

  return { locale: localeCandidate, page } as const;
}

function chunkProducts(products: Product[], page: number) {
  const start = (page - 1) * PRODUCTS_PER_SITEMAP;
  return products.slice(start, start + PRODUCTS_PER_SITEMAP);
}

async function buildProductSitemap(locale: string, page: number) {
  const products = await listProducts();
  const pageItems = chunkProducts(products, page);
  if (!pageItems.length) return notFoundResponse();

  const urls = pageItems.map((product) => {
    const slug = normalizeSlug(product.slug ?? product.id);
    const lastmod = product.updatedAt ?? new Date().toISOString();

    const alternates: Record<string, string> = {};
    supportedLocales.forEach((lng) => {
      alternates[lng] = buildAbsoluteUrl(buildProductPath(slug, lng));
    });
    alternates["x-default"] = buildAbsoluteUrl(buildProductPath(slug, defaultLocale));

    return {
      loc: buildAbsoluteUrl(buildProductPath(slug, locale)),
      lastmod,
      alternates,
    };
  });

  return xmlResponse(renderUrlSet(urls));
}

export async function GET(
  _request: Request,
  { params }: { params: { sitemap: string } },
) {
  if (params.sitemap === "sitemap-index") {
    return buildIndex();
  }

  if (params.sitemap === "sitemap") {
    return buildBaseSitemap();
  }

  const productRequest = parseProductRequest(params.sitemap);
  if (productRequest) {
    return buildProductSitemap(productRequest.locale, productRequest.page);
  }

  return notFoundResponse();
}
