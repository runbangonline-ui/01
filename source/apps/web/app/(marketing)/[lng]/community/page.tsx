import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function CommunityPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 text-slate-50">
      <div className="rounded-2xl bg-white/5 p-8 shadow-xl shadow-slate-900/40 ring-1 ring-white/10">
        <h1 className="text-3xl font-semibold text-white">{dict.nav_community}</h1>
        <p className="mt-3 text-lg text-slate-200">{dict.community_intro}</p>
      </div>
    </section>
  );
}
