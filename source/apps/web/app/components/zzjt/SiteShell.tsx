import Link from "next/link";
import type { ReactNode } from "react";
import { mainNav, siteConfig } from "@/config/site";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-lg font-bold tracking-wide text-slate-900">
            ZZJT
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
            {mainNav.map((item) => (
              <Link key={item.href} href={item.href} className="text-slate-700 hover:text-blue-700">
                {item.label}
              </Link>
            ))}
          </nav>
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            WhatsApp
          </a>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3">
          <div>
            <p className="text-base font-semibold text-white">ZZJT</p>
            <p className="mt-2 text-sm text-slate-400">
              Reliable B2B supply chain and custom manufacturing coordination for global buyers.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Quick Links</p>
            <ul className="mt-2 space-y-1 text-sm">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Contact</p>
            <ul className="mt-2 space-y-1 text-sm text-slate-300">
              <li>WhatsApp: {siteConfig.whatsappNumber}</li>
              <li>Email: {siteConfig.email}</li>
              <li>Website: {siteConfig.websiteLabel}</li>
              <li>Business Hours: {siteConfig.businessHours}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} ZZJT. All rights reserved.
        </div>
      </footer>

      <a
        href={siteConfig.whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700"
      >
        Chat on WhatsApp
      </a>
    </div>
  );
}
