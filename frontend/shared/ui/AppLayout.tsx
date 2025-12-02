"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export type NavItem = {
  label: string;
  href: string;
};

type Props = {
  title: string;
  nav: NavItem[];
  children: ReactNode;
};

export function AppLayout({ title, nav, children }: Props) {
  const pathname = usePathname();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">{title}</div>
        <nav className="sidebar__nav">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${pathname === item.href ? "nav-link--active" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="app-shell__main">
        <header className="topbar">
          <div>
            <p className="breadcrumb">RBJT Global · Internal Operations</p>
            <h1 className="page-title">{nav.find((item) => item.href === pathname)?.label ?? "Dashboard"}</h1>
          </div>
          <div className="user-chip" title="当前登录账号">
            <span className="user-chip__avatar">RB</span>
            <div>
              <div className="user-chip__name">Ops Engineer</div>
              <div className="user-chip__role">admin</div>
            </div>
          </div>
        </header>

        <div className="page-content">{children}</div>
      </div>
    </div>
  );
}

export default AppLayout;
