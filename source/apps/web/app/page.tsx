import Link from "next/link";
import type { Metadata } from "next";
import { SiteShell } from "@/components/zzjt/SiteShell";
import { productCategories, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: siteConfig.primaryTitle,
  description: siteConfig.primaryDescription,
};

const highlights = [
  "Fast Response for Global Buyers",
  "Flexible Customization",
  "Stable Quality Control",
  "Efficient Supply Chain Coordination",
  "Long-Term Cooperation Mindset",
];

export default function HomePage() {
  return (
    <SiteShell>
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div className="space-y-5">
            <p className="inline-flex rounded-full bg-blue-600/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-200">
              Global B2B Supply Partner
            </p>
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              Reliable Supply Chain & Custom Manufacturing Support for International Buyers
            </h1>
            <p className="max-w-2xl text-base text-slate-200 md:text-lg">
              ZZJT helps overseas importers, wholesalers, and engineering teams secure stable products, flexible
              customization, and dependable delivery through coordinated factory and supply chain resources.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                Get a Quote
              </Link>
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Contact on WhatsApp
              </a>
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-slate-900/70 p-6">
            <p className="text-sm font-semibold text-white">Fast Inquiry Channel</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-200">
              <li>WhatsApp: {siteConfig.whatsappNumber}</li>
              <li>Email: {siteConfig.email}</li>
              <li>Response target: within 12 working hours</li>
              <li>Support for RFQ, custom specs, and delivery planning</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold">Core Business</h2>
        <p className="mt-3 max-w-3xl text-slate-600">
          We focus on international B2B trade with practical, execution-oriented service: requirement clarification,
          supplier matching, process follow-up, and export delivery coordination.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-bold">Product & Service Categories</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {productCategories.map((item) => (
            <article key={item.name} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl font-bold">Why Choose ZZJT</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {highlights.map((item) => (
              <div key={item} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-700">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold">Custom Manufacturing & Supply Ability</h2>
        <p className="mt-3 max-w-3xl text-slate-600">
          From sample confirmation to batch delivery, we coordinate factories and upstream partners to keep quality,
          lead time, and shipment plans on track. Our team supports long-term buyers who need consistency, not one-off
          transactions.
        </p>
      </section>

      <section className="bg-blue-700 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">Fast Inquiry, Clear Next Step</h2>
            <p className="mt-2 text-blue-100">Share your product list or drawing. We will reply with actionable options.</p>
          </div>
          <Link href="/contact" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">
            Start Inquiry
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
