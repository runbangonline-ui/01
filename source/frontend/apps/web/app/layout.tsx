import "../globals.css";
import type { Metadata } from "next";
import { AppLayout, type NavItem } from "../../shared/ui/AppLayout";
import { baseMetadata } from "./seo/siteMetadata";

const nav: NavItem[] = [
  { label: "首页", href: "/" },
  { label: "产品中心", href: "/products" },
  { label: "解决方案", href: "/solutions" },
  { label: "关于我们", href: "/about" }
];

export const metadata: Metadata = baseMetadata;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900">
        <AppLayout title="RBJT Global • Web" nav={nav}>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}
