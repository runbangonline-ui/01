import { getDictionary } from "../../i18n/getDictionary";
import { resolveLocale, type Locale } from "../../i18n/languages";
import { FAKE_PRODUCTS } from "@/app/i18n/fake-products";

// EN: Localized Products page placeholder.
// ZH: 多语言「产品列表」页面占位实现。
export default async function ProductsPage({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  const resolvedParams = await params;
  const lng: Locale = resolveLocale(resolvedParams?.lng);
  const dict = await getDictionary(lng);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
      <div className="flex flex-col gap-3">
        <div className="inline-flex w-fit items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 ring-1 ring-sky-100">
          {dict.products_intro_tagline}
        </div>
        <div>
          <h1 className="text-3xl font-semibold mb-2 text-slate-900">
            {dict.page_products_title}
          </h1>
          <p className="text-base text-slate-600 max-w-3xl">
            {dict.page_products_desc}
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {FAKE_PRODUCTS.map((p) => (
          <div key={p.id} className="border p-4 rounded-md shadow bg-white">
            <img src={p.image} alt={p.name} className="w-full h-40 object-cover" />
            <h3 className="font-semibold mt-2">{p.name}</h3>
            <p className="text-primary">${p.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
