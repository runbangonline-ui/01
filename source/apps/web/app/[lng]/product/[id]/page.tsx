import { getDictionary } from "../../../i18n/getDictionary";
import { resolveLocale, type Locale } from "../../../i18n/languages";

// EN: Localized product detail page placeholder.
// ZH: 多语言产品详情页面占位实现。
export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ lng: string; id: string }>;
}) {
  const resolvedParams = await params;
  const lng: Locale = resolveLocale(resolvedParams?.lng);
  const dict = await getDictionary(lng);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold mb-2">
        {dict.page_product_detail_title.replace("{id}", resolvedParams.id)}
      </h1>
      <p className="text-sm text-slate-600">{dict.page_product_detail_desc.replace("{lng}", lng)}</p>
      <p className="mt-4 text-sm text-slate-500">{dict.hero_title}</p>
    </div>
  );
}
