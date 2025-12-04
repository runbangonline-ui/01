import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function DocsPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  type DocSection = {
    title: string;
    description: string;
    links: string[];
  };

  const sections: DocSection[] = dict.docs_sections || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">
          {dict.page_docs_title}
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          {dict.page_docs_desc}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <div
            key={section.title}
            className="flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm"
          >
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
              <p className="text-sm text-slate-600">{section.description}</p>
            </div>

            <ul className="space-y-2 text-sm text-slate-700">
              {section.links.map((link) => (
                <li
                  key={link}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                    {link}
                  </span>
                  <span className="text-xs font-semibold text-sky-700">PDF</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
