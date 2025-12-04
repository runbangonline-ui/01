import { apiGet } from "@api";
import { getDictionary } from "@i18n/i18n";
import { buildAbsoluteUrl } from "./seo/siteMetadata";

export const revalidate = 300;

export default async function Page() {
  const t = getDictionary("en");
  let health: unknown = null;
  try {
    health = await apiGet("/health", { cache: "force-cache", revalidate });
  } catch (error) {
    health = { status: "unavailable", message: String(error) };
  }

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "RBJT Global",
    url: buildAbsoluteUrl(),
    description:
      "Low-latency, secure commerce infrastructure for international buyers with Google-friendly defaults.",
    sameAs: [
      "https://www.linkedin.com/company/rbjtglobal",
      "https://twitter.com",
      "https://www.youtube.com",
    ],
  } as const;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-12">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">
          Faster, cleaner, Google-first
        </p>
        <h1 className="text-3xl font-semibold text-slate-900 md:text-4xl">{t.welcome}（WEB）</h1>
        <p className="max-w-2xl text-sm text-slate-600 md:text-base">
          A streamlined landing surface that uses cached data, structured metadata, and consistent URL rules to
          satisfy search engines without sacrificing operator visibility.
        </p>
      </header>

      <section className="rounded-2xl border border-emerald-100 bg-emerald-50/80 p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">Performance</p>
            <h2 className="text-xl font-semibold text-emerald-900">Cached service health</h2>
            <p className="text-sm text-emerald-800">
              The health snapshot is cached for 5 minutes to reduce origin round-trips while keeping operators informed.
            </p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
            5 min cache
          </span>
        </div>
        <pre className="mt-4 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-emerald-100">
          {JSON.stringify(health, null, 2)}
        </pre>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Crawl-friendly defaults</h3>
          <p className="mt-2 text-sm text-slate-600">
            Canonical URLs, hreflang alternates, robots rules, and a generated sitemap keep Google aware of every locale without
            extra payloads in the render path.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Lean page structure</h3>
          <p className="mt-2 text-sm text-slate-600">
            Server components keep the initial payload minimal, while structured data highlights the brand for richer search
            snippets.
          </p>
        </article>
      </section>

      <script type="application/ld+json" suppressHydrationWarning>
        {JSON.stringify(organizationSchema)}
      </script>
    </main>
  );
}
