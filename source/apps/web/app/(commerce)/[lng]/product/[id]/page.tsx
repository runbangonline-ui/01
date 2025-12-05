import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { buildAbsoluteUrl } from "@/app/seo/siteMetadata";
import { getProductDetail, listProducts } from "@/lib/server/product-api";
import { formatPrice } from "@/lib/utils";
import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, supportedLocales, type Locale } from "@/i18n/languages";

const PRODUCT_IMAGE_FALLBACK = "/product-placeholder.svg";

export const dynamicParams = false;
export const revalidate = 180;

export async function generateMetadata({
  params,
}: {
  params: { lng: string; id: string };
}): Promise<Metadata> {
  const lng: Locale = resolveLocale(params?.lng);
  const product = await getProductDetail(params.id, lng);
  if (!product) return {};

  const slug = product.slug ?? params.id;
  const languages = product.availableLanguages ?? [product.lang];
  const alternates: Record<string, string> = {};

  languages.forEach((code) => {
    alternates[code] = buildAbsoluteUrl(`/${code}/product/${slug}`);
  });

  if (product.defaultLang) {
    alternates["x-default"] = buildAbsoluteUrl(`/${product.defaultLang}/product/${slug}`);
  }

  return {
    title: product.title,
    description: product.description,
    alternates: {
      languages: alternates,
    },
  };
}

export async function generateStaticParams() {
  const products = await listProducts();
  const slugs = products
    .map((product) => product.slug || String(product.id))
    .filter(Boolean)
    .slice(0, 50);

  const slugList = slugs.length > 0 ? slugs : ["sample-product"];

  return supportedLocales.flatMap((lng) => slugList.map((id) => ({ lng, id })));
}

export default async function ProductDetailPage({
  params,
}: {
  params: { lng: string; id: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);
  const product = await getProductDetail(params.id, lng);

  if (!product) return notFound();

  const title = dict.page_product_detail_title?.replace("{id}", params.id) ?? product.title;
  const description =
    product.description ??
    dict.page_product_detail_desc?.replace("{lng}", lng) ??
    "Localized detail view for cross-border buyers.";
  const productSlug = product.slug ?? product.id;
  const productUrl = buildAbsoluteUrl(`/${lng}/product/${productSlug}`);
  const primaryImage = product.images?.[0]?.url;
  const productImage = primaryImage
    ? primaryImage.startsWith("http")
      ? primaryImage
      : buildAbsoluteUrl(primaryImage)
    : buildAbsoluteUrl(PRODUCT_IMAGE_FALLBACK);
  const price = Number.isFinite(product.price) ? Number(product.price) : undefined;
  const offers = price
    ? {
        "@type": "Offer",
        url: productUrl,
        priceCurrency: "USD",
        price: price.toFixed(2),
        availability: "https://schema.org/InStock",
      }
    : undefined;
  const productJsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.title,
    image: [productImage],
    description,
    sku: product.sku ?? product.id,
    brand: {
      "@type": "Brand",
      name: "RBJT Global",
    },
    offers,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <Section className="mx-auto max-w-6xl space-y-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <Card className="space-y-6 p-6">
            <div className="aspect-square overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
              <img
                src={productImage}
                alt={product.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold text-slate-900">{product.title}</h1>
              <p className="text-lg text-slate-700">{title}</p>
              <p className="text-xl font-semibold text-emerald-600">
                {formatPrice(product.price, "USD", lng) ?? dict.products_price_unknown}
              </p>
              {product.sku ? (
                <p className="text-xs uppercase tracking-wide text-slate-500">SKU: {product.sku}</p>
              ) : null}
            </div>
            <ButtonLink href={`/${lng}/products`} trackingId="product-back" trackingLocale={lng}>
              {dict.products_back_to_list ?? "Back to products"}
            </ButtonLink>
          </Card>

          <Card className="space-y-4 p-6">
            <h2 className="text-xl font-semibold text-slate-900">
              {dict.hero_title ?? "Borderless commerce"}
            </h2>
            <p className="text-sm text-slate-700">{description}</p>
            <p className="rounded-md bg-slate-50 p-3 text-xs text-slate-600">
              {dict.page_product_detail_hint ??
                "Production-ready product detail view powered by the RBJT Global API."}
            </p>
          </Card>
        </div>
      </Section>
    </>
  );
}
