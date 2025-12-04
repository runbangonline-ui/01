import { getDictionary } from "../../i18n/getDictionary";
import { resolveLocale, type Locale } from "../../i18n/languages";
import Image from "next/image";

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

  type Product = {
    name: string;
    description: string;
    image: string;
    tags: string[];
    specs: string[];
    badge?: string;
  };

  const products: Product[] = dict.products_catalog || [];

  const blurPlaceholder =
    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0nNDAnIGhlaWdodD0nNDAiIHZpZXdCb3g9JzAgMCA0MCA0MCcgeG1sbnpzO" +
    "j0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnPjxyZWN0IHdpZHRoPSc0MCcgaGVpZ2h0PSc0MCcgcng9JzgnIGZpbGw9JyNFQ0YyRkcnI" +
    "g0KICAgIGZpbGwtb3BhY2l0eT0nMC43Jy8+PHBhdGggZD0nTTAgMjAgQzEwIDE1IDI1IDE1IDQwIDIwIFY0MCBIMCBaJyBmaWxsPScjRjdHQ" +
    "jlCJyBmaWxsLW9wYWNpdHk9JzAuNCcgLz48L3N2Zz4=";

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

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 p-8 text-center text-slate-700">
          <p className="text-sm font-semibold">{dict.products_empty_state ?? "No products available right now."}</p>
          <p className="mt-2 text-xs text-slate-500">{dict.products_empty_state_detail ?? "Please check back soon or contact our team."}</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {products.map((product) => (
            <div
              key={product.name}
              className="rounded-2xl border border-slate-200 bg-white/70 shadow-sm backdrop-blur"
            >
              <div className="flex flex-col gap-4 md:flex-row">
                <div className="relative h-52 w-full overflow-hidden rounded-t-2xl md:h-full md:w-2/5 md:rounded-l-2xl md:rounded-tr-none">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 40vw"
                    priority
                    placeholder="blur"
                    blurDataURL={blurPlaceholder}
                    fetchPriority="high"
                  />
                  {product.badge ? (
                    <span className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm ring-1 ring-white/80">
                      {product.badge}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold text-slate-900">
                      {product.name}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {product.description}
                    </p>
                  </div>

                  <ul className="grid grid-cols-1 gap-2 text-sm text-slate-700 sm:grid-cols-2">
                    {product.specs.map((spec) => (
                      <li
                        key={spec}
                        className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2"
                      >
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-center justify-between text-sm font-medium text-sky-700">
                    <span>{dict.products_contact_hint}</span>
                    <span>→</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
