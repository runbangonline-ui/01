import "../globals.css";
import { AppLayout, type NavItem } from "../../shared/ui/AppLayout";

const nav: NavItem[] = [
  { label: "仪表盘", href: "/" },
  { label: "我的订单", href: "/orders" },
  { label: "发票与支付", href: "/billing" },
  { label: "账户设置", href: "/account" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppLayout title="RBJT Global • 客户中心" nav={nav}>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}
