import type { Metadata } from "next";
import { SiteShell } from "@/components/zzjt/SiteShell";

export const metadata: Metadata = {
  title: "FAQ | ZZJT",
  description: "Common FAQ about MOQ, customization, lead time, sample policy, and payment/shipping for ZZJT buyers.",
};

const faqItems = [
  {
    q: "What is your MOQ?",
    a: "MOQ depends on product type and customization level. We evaluate MOQ with buyers based on project and reorder plan.",
  },
  {
    q: "Can you support customization?",
    a: "Yes. We support customization via drawings, sample reference, and technical requirement confirmation.",
  },
  {
    q: "What is the lead time?",
    a: "Lead time varies by category and order volume. We provide a practical production and delivery schedule before PO confirmation.",
  },
  {
    q: "Do you provide samples?",
    a: "Sample support is available for qualification and fit verification. Sample terms are confirmed case by case.",
  },
  {
    q: "What payment and shipping options do you support?",
    a: "Payment and shipping methods are discussed per order, including destination, product nature, and delivery urgency.",
  },
];

export default function FAQPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-4xl px-4 py-16">
        <h1 className="text-4xl font-bold">FAQ</h1>
        <div className="mt-8 space-y-4">
          {faqItems.map((item) => (
            <article key={item.q} className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold">{item.q}</h2>
              <p className="mt-2 text-sm text-slate-600">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
