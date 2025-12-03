import "../globals.css";
import { AppLayout, type NavItem } from "../../shared/ui/AppLayout";

const nav: NavItem[] = [
  { label: "总览", href: "/" },
  { label: "蓝绿部署控制台", href: "/devops" },
  { label: "系统监控", href: "/dashboard" },
  { label: "DevOps 日志", href: "/devops/logs" },
  { label: "系统日志", href: "/logs" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppLayout title="RBJT Global • ROOT Console" nav={nav}>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}
