import "../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "RBJT 自动报价系统 V1",
  description: "面向外贸业务的自动报价中台",
};

const nav = [
  { href: "/", label: "仪表盘" },
  { href: "/customers", label: "客户管理" },
  { href: "/products", label: "产品库" },
  { href: "/rules", label: "报价规则" },
  { href: "/quotes", label: "报价记录" },
  { href: "/quotes/new", label: "新建报价" },
  { href: "/templates", label: "模板管理" },
  { href: "/settings", label: "系统设置" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="bg-slate-100 text-slate-900">
        <div className="min-h-screen grid grid-cols-[220px_1fr]">
          <aside className="bg-slate-900 text-slate-100 p-4">
            <h1 className="text-lg font-semibold mb-6">RBJT Quote V1</h1>
            <nav className="space-y-2">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="block rounded px-3 py-2 text-sm hover:bg-slate-800">
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
