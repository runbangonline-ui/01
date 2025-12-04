import { notFound } from "next/navigation";

import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, type Locale } from "@/i18n/languages";
import { getProductById, type Product } from "@/lib/server/product-api";

export default async function ProductDetailPage({
  params,
}: {
  params: { lng: string; id: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  let product: Product | null = null;

  try {
    product = await getProductById(params.id, lng);
  } catch (error) {
    console.error("[product-detail] Failed to load product", error);
  }

  if (!product) return notFound();

  const title =
    dict.page_product_detail_title?.replace("{id}", params.id) ?? `Product #${params.id}`;
  const description =
    dict.page_product_detail_desc?.replace("{lng}", lng) ??
    "Localized detail view for cross-border buyers.";

  return (
    <Section className="mx-auto max-w-6xl space-y-10">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <Card className="space-y-6 p-6">
          <div className="aspect-square overflow-hidden rounded-xl border border-slate-100">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold text-slate-900">{product.name}</h1>
            <p className="text-lg text-slate-700">{title}</p>
            <p className="text-xl font-semibold text-emerald-600">${product.price}</p>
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
              "Demo data only. Wire this view to your product catalog service for production."}
          </p>
        </Card>
      </div>
    </Section>
  );
}
