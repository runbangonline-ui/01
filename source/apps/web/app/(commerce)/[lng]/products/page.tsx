import { formatPrice } from "@/lib/utils";
import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, supportedLocales, type Locale } from "@/i18n/languages";
import type { ProductResponse } from "@/types/product";

const PRODUCT_IMAGE_FALLBACK = "/product-placeholder.svg";

export const revalidate = 180;
export const dynamicParams = false;

export function generateStaticParams() {
  return supportedLocales.map((lng) => ({ lng }));
}

export default async function ProductsPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);
  const base = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");
  const response = await fetch(`${base}/api/products?lang=${lng}`, { next: { revalidate: 180 } });
  const payload = (await response.json()) as ProductResponse;
  const products = payload.data ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12">
      <div className="flex flex-col gap-3">
        <div className="inline-flex w-fit items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 ring-1 ring-sky-100">
          {dict.products_intro_tagline}
        </div>
        <div>
          <h1 className="mb-2 text-3xl font-semibold text-slate-900">{dict.page_products_title}</h1>
          <p className="max-w-3xl text-base text-slate-600">{dict.page_products_desc}</p>
        </div>
      </div>

      {!products.length ? (
        <div className="rounded-lg border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
          {dict.products_empty_state ?? "No products are available at this time."}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="rounded-md border bg-white p-4 shadow">
              <div className="aspect-video overflow-hidden rounded-md border border-slate-100 bg-slate-50">
                <img
                  src={product.images?.[0]?.url || PRODUCT_IMAGE_FALLBACK}
                  alt={product.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">{product.title}</h3>
              {product.description ? (
                <p className="mt-1 text-sm text-slate-600 line-clamp-2">{product.description}</p>
              ) : null}
              <p className="mt-3 text-base font-semibold text-emerald-600">
                {formatPrice(product.price, "USD", lng) ?? dict.products_price_unknown}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
