import type { Metadata } from "next";
import { SiteShell } from "@/components/zzjt/SiteShell";
import { productCategories } from "@/config/site";

export const metadata: Metadata = {
  title: "Products & Solutions | ZZJT",
  description:
    "Explore ZZJT product and service categories for industrial sourcing, custom parts, OEM/ODM projects, and supply chain support.",
};

export default function ProductsPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold">Products & Solutions</h1>
        <p className="mt-4 max-w-3xl text-slate-600">
          The categories below are structured to support fast RFQ handling today and easy expansion into dedicated detail
          pages in future iterations.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {productCategories.map((item) => (
            <article key={item.name} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold">{item.name}</h2>
              <p className="mt-3 text-sm text-slate-600">{item.summary}</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-blue-700">Detail page ready for extension</p>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
