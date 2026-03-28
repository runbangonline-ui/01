import type { Metadata } from "next";
import { SiteShell } from "@/components/zzjt/SiteShell";

export const metadata: Metadata = {
  title: "Why Choose ZZJT | B2B Partner Advantages",
  description:
    "See why global buyers work with ZZJT: fast response, stable quality, customization support, and delivery coordination.",
};

const reasons = [
  {
    title: "Fast Response",
    detail: "Dedicated communication for RFQ review, spec confirmation, and solution proposal with clear timelines.",
  },
  {
    title: "Stable Quality",
    detail: "Supplier coordination and process checks focused on consistency across repeat orders.",
  },
  {
    title: "Flexible MOQ",
    detail: "Practical MOQ planning based on project stage, product type, and long-term cooperation potential.",
  },
  {
    title: "Customization Support",
    detail: "Support for drawing-based customization, sample alignment, and manufacturing coordination.",
  },
  {
    title: "Delivery Coordination",
    detail: "Integrated handling of scheduling, packing requirements, and export documentation.",
  },
  {
    title: "Long-Term Mindset",
    detail: "Built for ongoing cooperation with wholesalers, project buyers, and engineering procurement teams.",
  },
];

export default function WhyUsPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold">Why Us</h1>
        <p className="mt-4 max-w-3xl text-slate-600">
          ZZJT is positioned as a reliable execution partner, not just an order taker. We prioritize speed, stability,
          and coordination.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reasons.map((item) => (
            <article key={item.title} className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="mt-3 text-sm text-slate-600">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
