import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { AccountLoginPanel } from "./AccountLoginPanel";
import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function AccountPage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  const benefits = dict.account_create_benefits ?? [];
  const loginHighlights = dict.account_login_highlights ?? [];

  const loginOptions = [
    {
      key: "username",
      label: dict.account_login_option_username,
      description: dict.account_login_option_username_desc,
      actionLabel: dict.account_login_submit,
      fields: [
        {
          name: "username",
          label: dict.account_login_username_label,
          placeholder: dict.account_login_username_placeholder,
        },
        {
          name: "password",
          label: dict.account_login_password_label,
          placeholder: dict.account_login_password_placeholder,
          type: "password",
        },
      ],
    },
    {
      key: "email",
      label: dict.account_login_option_email,
      description: dict.account_login_option_email_desc,
      actionLabel: dict.account_login_submit,
      fields: [
        {
          name: "email",
          label: dict.account_login_email_label,
          placeholder: dict.account_login_email_placeholder,
          type: "email",
        },
        {
          name: "password",
          label: dict.account_login_password_label,
          placeholder: dict.account_login_password_placeholder,
          type: "password",
        },
      ],
    },
    {
      key: "te",
      label: dict.account_login_option_te,
      description: dict.account_login_option_te_desc,
      actionLabel: dict.account_login_te_action,
      note: dict.account_login_te_note,
    },
  ];

  return (
    <Section className="bg-slate-50">
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm">
            {dict.account_page_badge}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">{dict.account_page_title}</h1>
          <p className="text-sm text-slate-600 md:text-base">{dict.account_page_description}</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <Card className="flex flex-col gap-5 border-slate-200 bg-gradient-to-b from-white to-slate-50 p-7 shadow-md">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">{dict.account_create_title}</p>
              <h2 className="text-2xl font-semibold text-slate-900">{dict.account_create_subtitle}</h2>
              <p className="text-sm text-slate-600">{dict.account_create_body}</p>
            </div>

            <ul className="space-y-2 text-sm text-slate-800">
              {benefits.map((benefit: string) => (
                <li key={benefit} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-green-500" aria-hidden />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <Button className="w-full text-base">{dict.account_create_cta}</Button>
            <p className="text-xs text-slate-500">{dict.account_create_note}</p>
          </Card>

          <Card className="flex flex-col gap-4 border-slate-200 bg-white p-7 shadow-md">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700">
              {loginHighlights.map((highlight: string) => (
                <span key={highlight} className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden />
                  {highlight}
                </span>
              ))}
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-slate-900">{dict.account_login_title}</h2>
              <p className="text-sm text-slate-600">{dict.account_login_description}</p>
            </div>

            <AccountLoginPanel
              options={loginOptions}
              rememberLabel={dict.account_login_remember}
              forgotLabel={dict.account_login_forgot}
              validation={{
                required: dict.account_login_error_required,
                email: dict.account_login_error_email,
                password: dict.account_login_error_password,
              }}
            />
          </Card>
        </div>
      </div>
    </Section>
  );
}
