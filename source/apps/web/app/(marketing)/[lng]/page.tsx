import { getDictionary } from "@/i18n/getDictionary";
import { resolveLocale, staticLocaleParams, type Locale } from "@/i18n/languages";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Button, ButtonLink } from "@/components/ui/Button";

// EN: Locale-specific homepage using dictionary.
// ZH: 使用语言字典渲染的多语言首页。
export const dynamicParams = false;

export function generateStaticParams() {
  return staticLocaleParams;
}

export default async function HomePage({
  params,
}: {
  params: { lng: string };
}) {
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  const experienceTracks = dict.home_experience_tracks ?? [];
  const productTiles = dict.home_product_tiles ?? [];
  const supportHighlights = dict.home_support_highlights ?? [];
  const performanceStats = dict.home_performance_stats ?? [];
  const rolloutSteps = dict.home_rollout_steps ?? [];
  const edgeMoments = dict.home_edge_moments ?? [];
  const heroConsolePanel =
    dict.hero_console_panel ??
    (
      {
        title: "Console",
        statusTag: "Live",
        throughputLabel: "Throughput",
        throughputDelta: "+0%",
        throughputNote: "",
        securityTitle: "Security",
        securityStatus: "Live",
        securityNote: "",
        securityMetrics: [],
        capabilities: [],
      } as const
    );
  const multiSurface =
    dict.home_multi_surface ??
    (
      {
        badge: "",
        title: "",
        description: "",
        highlights: [],
        cta_download: "",
        cta_guidelines: "",
        cta_navigation: "",
        render_hint: "",
      } as const
    );

  return (
    <>
      <Hero
        locale={lng}
        title={dict.hero_title}
        description={dict.hero_desc}
        primaryCta={dict.cta_primary}
        secondaryCta={dict.cta_secondary}
        primaryHref={`/${lng}/contact`}
        secondaryHref={`/${lng}/docs`}
        badge={dict.hero_badge}
        stats={dict.hero_stats}
        quickView={{
          label: dict.home_quick_view_label,
          deployment: dict.home_quick_view_deployment,
          name: dict.home_quick_view_name,
          status: dict.home_quick_view_status,
          points: dict.home_quick_view_points,
        }}
        globalMapTitle={dict.home_global_map_title}
        consolePanel={heroConsolePanel}
      />

      <Section className="relative overflow-hidden bg-slate-900 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-40 motion-reduce:hidden"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 30%, rgba(74,222,128,0.14), transparent 35%), radial-gradient(circle at 85% 15%, rgba(59,130,246,0.18), transparent 30%), radial-gradient(circle at 70% 80%, rgba(34,211,238,0.2), transparent 25%)",
          }}
        />

        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
              {dict.home_badge}
            </div>

            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{dict.home_title}</h2>
            <p className="text-base text-slate-200 md:text-lg">{dict.home_description}</p>

            <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 shadow-inner shadow-slate-900/50 lg:grid-cols-3">
              {rolloutSteps.map((step) => (
                <div key={step.title} className="space-y-2 rounded-xl bg-white/5 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-200">
                    <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-emerald-100">{step.status}</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
                  </div>
                  <p className="text-lg font-semibold text-white">{step.title}</p>
                  <p className="text-sm text-slate-200">{step.detail}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={`/${lng}/product`}
                trackingId="cta-design-preview"
                trackingLocale={lng}
                trackingPosition="rollout"
              >
                {dict.home_design_preview}
              </ButtonLink>
              <ButtonLink
                href={`/${lng}/solutions`}
                variant="ghost"
                className="border border-white/15 text-white hover:border-white/40 hover:bg-white/5"
                trackingId="cta-interface-tour"
                trackingLocale={lng}
                trackingPosition="rollout"
              >
                {dict.home_interface_tour}
              </ButtonLink>
            </div>
          </div>

          <div className="relative space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-900/30 backdrop-blur">
            <div className="flex items-center justify-between text-sm text-slate-100">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-100">{dict.home_global_map_badge}</p>
                <p className="text-base font-semibold">{dict.home_global_map_title}</p>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">{multiSurface.render_hint}</span>
            </div>
            <div className="relative h-64 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-slate-800/60 via-slate-900/70 to-black">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.12),transparent_45%)]" aria-hidden />
              <div className="absolute inset-6 rounded-2xl border border-dashed border-white/15" aria-hidden />
              <div className="absolute left-10 top-16 h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
              <div className="absolute left-16 top-24 h-2 w-2 rounded-full bg-blue-400" aria-hidden />
              <div className="absolute right-12 top-14 h-2 w-2 rounded-full bg-cyan-300" aria-hidden />
              <div className="absolute right-14 bottom-12 h-2 w-2 rounded-full bg-amber-300" aria-hidden />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(52,211,153,0.2),transparent_35%),radial-gradient(circle_at_70%_40%,rgba(59,130,246,0.25),transparent_35%),radial-gradient(circle_at_60%_80%,rgba(250,204,21,0.18),transparent_30%)]" aria-hidden />
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {edgeMoments.map((moment) => (
                <Card key={moment.title} className="border-white/15 bg-white/5 text-left text-white shadow-none">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-100">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" aria-hidden />
                    {moment.badge}
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-tight text-white">{moment.title}</p>
                  <p className="mt-2 text-xs text-slate-200">{moment.detail}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section className="bg-slate-50">
        <div className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700 shadow-sm">
              {multiSurface.badge}
            </div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{multiSurface.title}</h2>
            <p className="text-sm text-slate-600 md:text-base">{multiSurface.description}</p>
            <div className="grid gap-3 md:grid-cols-2">
              {multiSurface.highlights?.map((item) => (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={`/${lng}/product`}
                trackingId="cta-multisurface-download"
                trackingLocale={lng}
                trackingPosition="multi-surface"
              >
                {multiSurface.cta_download}
              </ButtonLink>
              <ButtonLink
                href={`/${lng}/docs`}
                variant="secondary"
                trackingId="cta-multisurface-guidelines"
                trackingLocale={lng}
                trackingPosition="multi-surface"
              >
                {multiSurface.cta_guidelines}
              </ButtonLink>
              <ButtonLink
                href={`/${lng}/community`}
                variant="ghost"
                trackingId="cta-multisurface-nav"
                trackingLocale={lng}
                trackingPosition="multi-surface"
              >
                {multiSurface.cta_navigation}
              </ButtonLink>
            </div>
          </div>

          <div className="grid w-full max-w-xl grid-cols-1 gap-4 md:grid-cols-3">
            {experienceTracks.map((track) => (
              <Card key={track.title} className="flex flex-col gap-3 border-slate-200/70 bg-white/90">
                <span className="inline-flex w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {track.badge}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{track.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{track.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{dict.home_product_lineup_badge}</p>
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{dict.home_product_lineup_title}</h2>
            </div>
            <ButtonLink
              href={`/${lng}/products`}
              variant="secondary"
              trackingId="cta-product-lineup"
              trackingLocale={lng}
              trackingPosition="product-lineup"
            >
              {dict.home_product_lineup_cta}
            </ButtonLink>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {productTiles.map((product) => (
              <Card
                key={product.name}
                className="flex h-full flex-col justify-between border-slate-200/70 bg-gradient-to-b from-white to-slate-50"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    <span className="h-2 w-2 rounded-full bg-blue-600" aria-hidden />
                    {product.pill}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{product.name}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{product.detail}</p>
                </div>
                <ButtonLink
                  className="mt-6 w-full"
                  variant="ghost"
                  href={`/${lng}/products?focus=${encodeURIComponent(product.name)}`}
                >
                  {dict.home_product_learn_more}
                </ButtonLink>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section className="relative overflow-hidden bg-[#0b172a] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-40 motion-reduce:hidden"
          style={{
            backgroundImage:
              "radial-gradient(circle at 8% 20%, rgba(59,130,246,0.18), transparent 30%), radial-gradient(circle at 80% 10%, rgba(34,211,238,0.14), transparent 28%), radial-gradient(circle at 70% 85%, rgba(16,185,129,0.16), transparent 30%)",
          }}
        />

        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
              {dict.home_support_heading}
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{dict.home_support_heading}</h2>
              <p className="text-base text-slate-100/90 md:text-lg">{dict.home_support_description}</p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {supportHighlights.map((item) => (
                <Card key={item.title} className="border-white/10 bg-white/5 text-left text-white shadow-none backdrop-blur">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-2 text-xs text-slate-200/90">{item.detail}</p>
                </Card>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={`/${lng}/support?channel=ai`}
                trackingId="cta-support-ai"
                trackingLocale={lng}
                trackingPosition="support"
              >
                {dict.home_support_cta_ai}
              </ButtonLink>
              <ButtonLink
                href={`/${lng}/contact`}
                variant="ghost"
                className="border border-white/15 text-white hover:border-white/40 hover:bg-white/5"
                trackingId="cta-support-human"
                trackingLocale={lng}
                trackingPosition="support"
              >
                {dict.home_support_cta_human}
              </ButtonLink>
            </div>
          </div>

          <div className="relative space-y-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-800/80 via-slate-900 to-slate-950 p-6 shadow-2xl shadow-slate-900/60 backdrop-blur">
            <div className="flex items-center justify-between text-sm text-slate-100">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-100">{dict.home_support_panel_title}</p>
                <p className="text-base font-semibold">{dict.home_support_panel_subtitle}</p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-100">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
                {dict.home_support_status}
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/20 p-5 shadow-inner shadow-black/30">
              <div className="rounded-2xl bg-gradient-to-br from-white/10 via-white/5 to-transparent p-4 text-sm leading-relaxed text-slate-50">
                <p className="font-semibold text-slate-50">{dict.home_support_prompt}</p>
                <p className="mt-2 text-slate-100/90">{dict.home_support_prompt_detail}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/90">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-200">
                  {dict.home_support_explore}
                  <span className="h-[1px] flex-1 bg-white/15" aria-hidden />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[dict.home_support_chip_docs, dict.home_support_chip_integrations, dict.home_support_chip_logistics].map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-100"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200">
                <span className="text-slate-50">{dict.home_support_typing_label}</span>
                <span className="flex-1 truncate text-white">{dict.home_support_typing_value}</span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-semibold text-slate-900">
                  {dict.home_support_typing_badge}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.18em] text-slate-300">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{dict.home_support_chip_docs}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{dict.home_support_chip_integrations}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">{dict.home_support_chip_logistics}</span>
            </div>
          </div>
        </div>
      </Section>

      <Section className="bg-slate-50">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{dict.home_performance_badge}</p>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{dict.home_performance_title}</h2>
            <p className="text-sm text-slate-600 md:text-base">{dict.home_performance_description}</p>
            <div className="grid grid-cols-2 gap-3">
              {performanceStats.map((stat) => (
                <Card key={stat.label} className="border-slate-200/70">
                  <div className="text-2xl font-semibold text-slate-900">{stat.value}</div>
                  <div className="text-sm font-medium text-slate-700">{stat.label}</div>
                  <p className="mt-1 text-xs text-slate-500">{stat.hint}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-slate-100" aria-hidden />
            <div className="relative space-y-4 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{dict.home_control_title}</p>
                  <p className="text-xs text-slate-500">{dict.home_control_subtitle}</p>
                </div>
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">{dict.home_control_status}</span>
              </div>
              <div className="h-44 rounded-2xl border border-dashed border-slate-200 bg-white" />
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl bg-blue-600/10 p-3 text-blue-900">
                  <div className="text-xs uppercase tracking-wide text-blue-700">{dict.home_control_metric_throughput}</div>
                  <div className="text-lg font-semibold">+26% QoQ</div>
                </div>
                <div className="rounded-xl bg-emerald-600/10 p-3 text-emerald-900">
                  <div className="text-xs uppercase tracking-wide text-emerald-700">{dict.home_control_metric_online}</div>
                  <div className="text-lg font-semibold">98.4% fleet</div>
                </div>
                <div className="rounded-xl bg-amber-600/10 p-3 text-amber-900">
                  <div className="text-xs uppercase tracking-wide text-amber-700">{dict.home_control_metric_firmware}</div>
                  <div className="text-lg font-semibold">Safe staged</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{dict.home_mobile_badge}</p>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{dict.home_mobile_title}</h2>
            <p className="text-sm text-slate-600 md:text-base">{dict.home_mobile_description}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={`/${lng}/products?platform=ios`}
                trackingId="cta-mobile-ios"
                trackingLocale={lng}
                trackingPosition="mobile"
              >
                {dict.home_mobile_cta_app_store}
              </ButtonLink>
              <ButtonLink
                href={`/${lng}/products?platform=android`}
                variant="secondary"
                trackingId="cta-mobile-android"
                trackingLocale={lng}
                trackingPosition="mobile"
              >
                {dict.home_mobile_cta_google}
              </ButtonLink>
              <ButtonLink
                href={`/${lng}/products?platform=apk`}
                variant="ghost"
                trackingId="cta-mobile-apk"
                trackingLocale={lng}
                trackingPosition="mobile"
              >
                {dict.home_mobile_cta_apk}
              </ButtonLink>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-slate-900 to-slate-900" aria-hidden />
            <div className="relative space-y-4 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{dict.home_mobile_card_title}</p>
                  <p className="text-xs text-slate-300">{dict.home_mobile_card_subtitle}</p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">{dict.home_mobile_card_status}</span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="h-64 rounded-xl border border-dashed border-white/20 bg-slate-800" />
                <p className="mt-3 text-xs text-slate-200">{dict.home_mobile_placeholder}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-lg font-semibold">{dict.home_mobile_feature_dark}</div>
                  <p className="text-slate-200">{dict.home_mobile_feature_dark_desc}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-lg font-semibold">{dict.home_mobile_feature_offline}</div>
                  <p className="text-slate-200">{dict.home_mobile_feature_offline_desc}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-lg font-semibold">{dict.home_mobile_feature_secure}</div>
                  <p className="text-slate-200">{dict.home_mobile_feature_secure_desc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section className="bg-slate-50">
        <div className="flex flex-col gap-6 items-start rounded-3xl border border-dashed border-slate-200 bg-white/70 p-8 text-slate-900 shadow-inner md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{dict.home_ready_badge}</p>
            <h3 className="text-xl font-semibold md:text-2xl">{dict.home_ready_title}</h3>
            <p className="text-sm text-slate-600 md:text-base">{dict.home_ready_desc}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink
              href={`/${lng}/contact`}
              trackingId="cta-ready-contact"
              trackingLocale={lng}
              trackingPosition="ready"
            >
              {dict.home_ready_cta_primary}
            </ButtonLink>
            <ButtonLink
              href={`/${lng}/pricing`}
              variant="secondary"
              trackingId="cta-ready-pricing"
              trackingLocale={lng}
              trackingPosition="ready"
            >
              {dict.home_ready_cta_secondary}
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
