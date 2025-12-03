"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Dictionary } from "../i18n/getDictionary";
import type { Locale } from "../i18n/languages";

// EN: Top navigation bar
// ZH: 顶部导航栏组件
export function Navbar({ lng, dict }: { lng: Locale; dict: Dictionary }) {
  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);

  const accountRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!accountOpen && accountTriggerRef.current) {
      accountTriggerRef.current.focus();
    }
  }, [accountOpen]);

  // 主导航菜单
  const navItems = [
    { href: `/${lng}`, label: dict.nav_home },
    { href: `/${lng}/products`, label: dict.nav_products },
    { href: `/${lng}/solutions`, label: dict.nav_business },
    { href: `/${lng}/community`, label: dict.nav_community },
    { href: `/${lng}/support`, label: dict.nav_support },
    { href: `/${lng}/cart`, label: dict.nav_cart_label },
  ];

  // 点击空白关闭账号面板
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (!accountRef.current) return;
      if (!accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountOpen(false);
      }
    };

    window.addEventListener("click", handler);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleSearch = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const searchUrl = `/${lng}/products?query=${encodeURIComponent(trimmed)}`;
    router.push(searchUrl);
  };

  const accountActions = [
    { label: dict.nav_account_overview, href: `/${lng}/account` },
    { label: dict.nav_account_orders, href: `/${lng}/orders` },
    { label: dict.nav_account_settings, href: `/${lng}/account/settings` },
    { label: dict.nav_account_support, href: `/${lng}/support` },
  ];

  // 🌟🌟🌟 所有括号与标签结构从此处开始严格成对闭合 🌟🌟🌟
  return (
    <header className="sticky left-0 right-0 top-0 z-40 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900/95 text-white shadow-[0_12px_30px_-24px_rgba(0,0,0,0.6)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 md:gap-4">
        {/* LOGO */}
        <Link
          href={`/${lng}`}
          className="group flex shrink-0 items-center rounded-xl bg-gradient-to-r from-amber-50 via-white to-sky-50 p-2 shadow-inner shadow-amber-100/60"
          aria-label="RBJT Global"
        >
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 text-base font-bold text-white shadow-lg shadow-amber-300/50 transition-transform duration-200 group-hover:scale-[1.02]">
            RB
          </span>
        </Link>

        {/* 主导航 */}
        <nav className="flex flex-1 flex-wrap items-center gap-1 text-sm font-semibold text-slate-100 md:gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 transition hover:bg-white/10 ${
                  active ? "bg-white/20 text-white shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)]" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 搜索框 */}
        <form
          className="relative w-full min-w-[240px] flex-1 md:max-w-sm"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            handleSearch(query);
          }}
        >
          <input
            className="h-10 w-full rounded-full border border-slate-500 bg-white/95 px-3 pr-10 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm shadow-slate-900/20 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-200"
            placeholder={dict.nav_search_placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={dict.nav_search_placeholder}
          />
          <button
            type="submit"
            className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-amber-500 text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-200"
            aria-label={dict.nav_search_label}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="mx-auto h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.3-4.3" />
            </svg>
          </button>
        </form>

        {/* 右侧按钮：账号 */}
        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          {/* 用户账号菜单 */}
          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={accountOpen}
              aria-controls="account-menu"
              ref={accountTriggerRef}
              className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-amber-500/30 transition hover:-translate-y-[1px] hover:border-amber-300 hover:bg-amber-500"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 22a8 8 0 0 0-16 0" />
              </svg>
              {dict.nav_account_label}
              <svg aria-hidden viewBox="0 0 24 24" className={`h-4 w-4 transition-transform ${accountOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {accountOpen && (
              <div
                id="account-menu"
                role="menu"
                aria-label={dict.nav_account_label}
                className="absolute right-0 top-full mt-3 w-[210px] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-200/70"
              >
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 shadow-inner shadow-slate-100">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        {dict.nav_account_label}
                      </p>
                      <p className="text-sm text-slate-700">{dict.nav_brand_tagline}</p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1">
                    {accountActions.map((action) => (
                      <Link
                        key={action.href}
                        href={action.href}
                        className="group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-white hover:text-amber-700"
                      >
                        <span>{action.label}</span>
                        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-amber-600" fill="none" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
