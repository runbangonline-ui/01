import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function AboutPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  const stats: { label: string; value: string; hint: string }[] =
    dict.about_stats || [];
  const values: { title: string; detail: string }[] = dict.about_values || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold text-slate-900">
          {dict.about_title}
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          {dict.about_story}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="text-2xl font-semibold text-slate-900">{item.value}</p>
            <p className="text-xs text-slate-600">{item.hint}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          {dict.about_values_title}
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700"
            >
              <p className="font-semibold text-slate-900">{value.title}</p>
              <p>{value.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
