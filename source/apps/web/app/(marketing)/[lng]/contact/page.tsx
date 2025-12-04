import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function ContactPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  type Channel = { label: string; value: string; note: string };
  const channels: Channel[] = dict.contact_channels || [];

  const offices: { region: string; detail: string }[] =
    dict.contact_offices || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">
          {dict.page_contact_title}
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          {dict.page_contact_desc}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            {dict.contact_how_to_reach}
          </h2>

          <ul className="space-y-3 text-sm text-slate-700">
            {channels.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900">{item.label}</span>
                  <span className="text-slate-600">{item.note}</span>
                </div>
                <span className="text-sky-700 font-semibold">{item.value}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-800">
            {dict.contact_response_sla}
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            {dict.contact_office_title}
          </h2>
          <ul className="space-y-3 text-sm text-slate-700">
            {offices.map((office) => (
              <li
                key={office.region}
                className="rounded-xl bg-slate-50 px-3 py-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    {office.region}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    {dict.contact_available}
                  </span>
                </div>
                <p className="text-slate-600">{office.detail}</p>
              </li>
            ))}
          </ul>

          <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {dict.contact_support_window}
          </div>
        </div>
      </div>
    </div>
  );
}
