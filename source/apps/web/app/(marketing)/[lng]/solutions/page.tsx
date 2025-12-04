import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function SolutionsPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  type Solution = {
    title: string;
    subtitle: string;
    summary: string;
    highlights: string[];
    metric: string;
  };

  const solutions: Solution[] = dict.solutions_cases || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">
          {dict.page_solutions_title}
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          {dict.page_solutions_desc}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {solutions.map((solution) => (
          <div
            key={solution.title}
            className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  {solution.subtitle}
                </p>
                <h2 className="text-xl font-semibold text-slate-900">
                  {solution.title}
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                {solution.metric}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              {solution.summary}
            </p>

            <ul className="space-y-2 text-sm text-slate-700">
              {solution.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2"
                >
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto text-sm font-semibold text-sky-700">
              {dict.solutions_cta_hint} →
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
