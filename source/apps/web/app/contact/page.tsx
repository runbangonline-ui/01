import type { Metadata } from "next";
import { SiteShell } from "@/components/zzjt/SiteShell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact ZZJT | RFQ & Business Inquiry",
  description: "Contact ZZJT via WhatsApp, email, or inquiry form for B2B sourcing and custom manufacturing needs.",
};

export default function ContactPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold">Contact</h1>
        <p className="mt-4 max-w-3xl text-slate-600">
          Send your inquiry with product specs, quantity, and target delivery timeline. We will respond with a clear next
          action plan.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Business Contact</h2>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>WhatsApp: {siteConfig.whatsappNumber}</li>
              <li>Email: {siteConfig.email}</li>
              <li>Website: {siteConfig.websiteLabel}</li>
              <li>Business Hours: {siteConfig.businessHours}</li>
            </ul>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-block rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Start WhatsApp Chat
            </a>
          </div>

          <form className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Inquiry Form</h2>
            <p className="mt-2 text-xs text-slate-500">Static placeholder form for deployment phase one.</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Name" />
              <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Company" />
              <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Email" />
              <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="WhatsApp / Phone" />
            </div>
            <textarea
              className="mt-4 min-h-32 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Tell us your product requirements, quantity, customization details, and expected lead time."
            />
            <button type="button" className="mt-4 rounded-full bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800">
              Submit Inquiry
            </button>
          </form>
        </div>
      </section>
    </SiteShell>
  );
}
