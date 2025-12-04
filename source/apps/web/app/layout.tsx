import "../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { baseMetadata } from "./seo/siteMetadata";

export const metadata: Metadata = baseMetadata;
export const dynamic = "force-dynamic";
export const revalidate = 0;

type NavItem = {
  href: string;
  label: string;
};

const nav: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/en/solutions", label: "Solutions" },
  { href: "/en/products", label: "Products" },
  { href: "/en/pricing", label: "Pricing" },
  { href: "/en/docs", label: "Docs" },
];

// 简单版 AppShell，替代原来的 @rbjt/ui.AppLayout
function AppShell({ nav, children }: { nav: NavItem[]; children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <div className="font-semibold tracking-tight">RBJT Global</div>
            <ul className="flex gap-4 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="hover:text-blue-600">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <AppShell nav={nav}>{children}</AppShell>;
}
