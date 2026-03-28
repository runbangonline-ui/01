import type { Metadata } from "next";
import { SiteShell } from "@/components/zzjt/SiteShell";

export const metadata: Metadata = {
  title: "About ZZJT | International B2B Trade Partner",
  description:
    "Learn how ZZJT supports global buyers through reliable supply chain integration, responsive communication, and long-term cooperation.",
};

export default function AboutPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-5xl px-4 py-16">
        <h1 className="text-4xl font-bold">About ZZJT</h1>
        <p className="mt-4 text-slate-600">
          ZZJT is focused on international B2B trading and supply chain coordination for overseas buyers who value
          reliability, transparency, and sustainable cooperation.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Mission</h2>
            <p className="mt-2 text-sm text-slate-600">
              Help global buyers secure stable products and execute projects with less friction from inquiry to delivery.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Vision</h2>
            <p className="mt-2 text-sm text-slate-600">
              Become a trusted long-term sourcing partner known for responsive service and dependable fulfillment.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Business Scope</h2>
            <p className="mt-2 text-sm text-slate-600">
              Industrial product sourcing, customization coordination, OEM/ODM follow-up, and export delivery support.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Working Style</h2>
            <p className="mt-2 text-sm text-slate-600">
              Fast response, clear communication, practical timelines, and process visibility for every active project.
            </p>
          </article>
        </div>
      </section>
    </SiteShell>
  );
}
