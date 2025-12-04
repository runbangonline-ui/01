import Link from "next/link";
import { getDictionary } from "../i18n/getDictionary";
import {
  defaultLocale,
  resolveLocale,
  localeNames,
  supportedLocales,
  type Locale,
} from "../i18n/languages";

export default async function NotFound({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  const resolvedParams = await params;
  const lng: Locale = resolveLocale(resolvedParams?.lng);
  const dict = await getDictionary(lng);
  const localeLabel = localeNames[lng] ?? lng;

  const description =
    dict.not_found_description?.replace("{language}", localeLabel) ??
    `We couldn't find the page you requested in ${localeLabel}.`;

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-16">
      <div className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-600">
            {dict.not_found_label}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
            {dict.not_found_title}
          </h1>
          <p className="text-base text-slate-600">{description}</p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 text-sm font-semibold">
          <Link
            href={`/${lng}`}
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-white shadow-sm transition hover:bg-blue-700"
          >
            {dict.not_found_back_home}
          </Link>
          <Link
            href={`/${lng}/support`}
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-white shadow-sm transition hover:bg-slate-800"
          >
            {dict.not_found_support_cta}
          </Link>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            {dict.not_found_languages_label}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {supportedLocales.map((locale) => (
              <Link
                key={locale}
                href={`/${locale}`}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium transition hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-700 ${
                  lng === locale
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
                aria-label={`${dict.not_found_switch_locale}: ${localeNames[locale]}`}
              >
                <span className="h-2 w-2 rounded-full bg-blue-500" aria-hidden />
                <span>{localeNames[locale]}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
