import "../globals.css";
import { AppLayout, type NavItem } from "../../shared/ui/AppLayout";

const nav: NavItem[] = [
  { label: "运营总览", href: "/" },
  { label: "订单管理", href: "/orders" },
  { label: "用户管理", href: "/users" },
  { label: "客服工单", href: "/support" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppLayout title="RBJT Global • Internal OPS" nav={nav}>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}
