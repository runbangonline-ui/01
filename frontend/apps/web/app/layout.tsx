import "../globals.css";
import { AppLayout, type NavItem } from "../../shared/ui/AppLayout";

const nav: NavItem[] = [
  { label: "首页", href: "/" },
  { label: "产品中心", href: "/products" },
  { label: "解决方案", href: "/solutions" },
  { label: "关于我们", href: "/about" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppLayout title="RBJT Global • Web" nav={nav}>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}
