import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function PricingPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  type Tier = {
    name: string;
    price: string;
    leadTime: string;
    features: string[];
    note: string;
  };

  const tiers: Tier[] = dict.pricing_tiers || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">
          {dict.page_pricing_title}
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          {dict.page_pricing_desc}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm"
          >
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-slate-900">{tier.name}</h2>
              <p className="text-sm text-slate-600">{tier.leadTime}</p>
            </div>
            <div className="text-3xl font-bold text-slate-900">{tier.price}</div>

            <ul className="space-y-2 text-sm text-slate-700">
              {tier.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2"
                >
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <p className="mt-auto text-sm font-medium text-slate-600">{tier.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
