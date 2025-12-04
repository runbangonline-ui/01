import { resolveLocale, type Locale } from "../../i18n/languages";
import { CommerceAPI } from "../../lib/commerceClient";
import { Section } from "../../components/ui/Section";
import { Card } from "../../components/ui/Card";
import { ButtonLink } from "../../components/ui/Button";

export default async function CommerceDemoPage({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  const resolvedParams = await params;
  const lng: Locale = resolveLocale(resolvedParams?.lng);
  const products = (await CommerceAPI.products()).products || [];

  return (
    <Section className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Full-stack demo</p>
          <h1 className="text-2xl font-semibold tracking-tight">BFF-driven cart & order API</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            This page pulls live data from the BFF ({process.env.NEXT_PUBLIC_BFF_URL || "http://localhost:9000/bff"}).
            Use the exported client helpers in <code>app/lib/commerceClient.ts</code> to log in, add to cart,
            submit an order, and trigger the simulated payment pipeline. All traffic now flows through the
            unified gateway (port 9000) to mirror the production topology.
          </p>
        </div>
        <ButtonLink href={`/${lng}/docs`} variant="secondary">
          View integration docs
        </ButtonLink>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((p: any) => (
          <Card key={p.id} className="h-full border-slate-200/70 bg-white/90 p-4">
            <p className="text-xs font-semibold text-slate-500">{p.sku}</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">{p.name}</h2>
            <p className="mt-1 text-sm text-slate-600">Package: {p.package_spec}</p>
            <p className="text-sm text-slate-600">Location: {p.location}</p>
            <p className="mt-3 text-xl font-semibold text-blue-700">${Number(p.price).toFixed(2)}</p>
            <p className="text-xs text-slate-500">Stock: {p.stock}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}
