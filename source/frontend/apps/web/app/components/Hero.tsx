import Image from "next/image";
import { Button, ButtonLink } from "./ui/Button";
import { Section } from "./ui/Section";

interface HeroProps {
  locale: string;
  title: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  primaryHref: string;
  secondaryHref: string;
  badge: string;
  stats: { label: string; value: string; detail: string }[];
  quickView: {
    label: string;
    deployment: string;
    name: string;
    status: string;
    points: string[];
  };
  globalMapTitle: string;
  consolePanel: {
    title: string;
    statusTag: string;
    throughputLabel: string;
    throughputDelta: string;
    throughputNote: string;
    securityTitle: string;
    securityStatus: string;
    securityNote: string;
    securityMetrics: { label: string; value: string }[];
    capabilities: { title: string; detail: string }[];
  };
}

// EN: Homepage hero section with immersive visual.
// ZH: 首页顶部 Hero 区块组件，带沉浸式视觉效果。
export function Hero({
  locale,
  title,
  description,
  primaryCta,
  secondaryCta,
  primaryHref,
  secondaryHref,
  badge,
  stats,
  quickView,
  globalMapTitle,
  consolePanel,
}: HeroProps) {
  return (
    <Section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-60 motion-reduce:hidden"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(59,130,246,0.25), transparent 35%), radial-gradient(circle at 80% 0%, rgba(56,189,248,0.22), transparent 30%), radial-gradient(circle at 70% 70%, rgba(14,165,233,0.2), transparent 25%)",
        }}
      />

      <Image
        src="/assets/hero-grid.svg"
        alt="Decorative global grid"
        fill
        priority
        fetchPriority="high"
        className="absolute inset-0 -z-10 object-cover opacity-70"
        sizes="100vw"
      />

      <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
            {badge}
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">{title}</h1>
          <p className="max-w-xl text-base text-slate-200 md:text-lg">{description}</p>

          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink
              href={primaryHref}
              className="shadow-lg shadow-blue-900/30"
              trackingId="cta-hero-primary"
              trackingLocale={locale}
              trackingPosition="hero-primary"
            >
              {primaryCta}
            </ButtonLink>
            <ButtonLink
              href={secondaryHref}
              variant="secondary"
              className="border-white/30 bg-white/5 text-white hover:border-white hover:bg-white/10"
              trackingId="cta-hero-secondary"
              trackingLocale={locale}
              trackingPosition="hero-secondary"
            >
              {secondaryCta}
            </ButtonLink>
          </div>

          <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur lg:max-w-2xl lg:grid-cols-2">
            {stats.map((stat) => (
              <div key={stat.label} className="space-y-1 rounded-xl bg-white/5 p-3 shadow-inner shadow-slate-900/40">
                <div className="text-2xl font-semibold">{stat.value}</div>
                <div className="text-sm text-slate-200">{stat.label}</div>
                <p className="text-xs text-slate-300/80">{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -left-10 top-10 hidden h-20 w-20 rounded-full bg-cyan-400/20 blur-3xl lg:block" aria-hidden />
          <div className="absolute -right-6 -top-12 hidden h-32 w-32 rounded-full bg-blue-500/20 blur-3xl lg:block" aria-hidden />

          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-800 via-slate-900 to-black shadow-2xl shadow-blue-900/50">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold">{consolePanel.title}</p>
                <p className="text-xs text-slate-300">{globalMapTitle}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="rounded-full bg-white/10 px-3 py-1 font-semibold">{consolePanel.statusTag}</span>
              </div>
            </div>

            <div className="space-y-4 px-6 pb-6 pt-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inner shadow-slate-900/50">
                  <div className="flex items-center justify-between text-xs text-slate-200">
                    <span>{consolePanel.throughputLabel}</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-emerald-200">{consolePanel.throughputDelta}</span>
                  </div>
                  <div className="mt-3 h-24 rounded-xl bg-gradient-to-br from-emerald-500/20 via-emerald-400/10 to-transparent" />
                  <p className="mt-2 text-[11px] text-slate-300">{consolePanel.throughputNote}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inner shadow-slate-900/50">
                  <div className="flex items-center justify-between text-xs text-slate-200">
                    <span>{consolePanel.securityTitle}</span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-1 text-amber-100">{consolePanel.securityStatus}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-3 text-center text-[11px]">
                    {consolePanel.securityMetrics.map((metric) => (
                      <div key={metric.label} className="rounded-lg bg-white/5 p-3">
                        <div className="text-lg font-semibold text-white">{metric.value}</div>
                        <p className="text-slate-300">{metric.label}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-slate-300">{consolePanel.securityNote}</p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {consolePanel.capabilities.map((capability) => (
                  <div key={capability.title} className="rounded-xl border border-white/5 bg-white/5 p-3 text-xs text-slate-200">
                    <div className="text-lg font-semibold text-white">{capability.title}</div>
                    <p className="text-slate-300">{capability.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="absolute -right-8 -bottom-10 hidden max-w-xs rounded-2xl border border-cyan-200/30 bg-white/70 p-4 text-slate-900 shadow-2xl shadow-cyan-500/30 backdrop-blur lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{quickView.label}</p>
            <div className="mt-2 flex items-center justify-between text-sm">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">{quickView.deployment}</p>
                <p className="text-base font-semibold">{quickView.name}</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">{quickView.status}</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              {quickView.points.map((point, idx) => (
                <li key={point} className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${idx === 0 ? "bg-emerald-500" : idx === 1 ? "bg-blue-500" : "bg-amber-500"}`}
                    aria-hidden
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
