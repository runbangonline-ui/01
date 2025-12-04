// Updated by Codex – Static Export Compatibility Fix v1.0
"use client";

import { usePathname, useRouter } from "next/navigation";
import { supportedLocales, localeNames, type Locale } from "../i18n/languages";

interface Props {
  currentLocale: string;
  label?: string;
}

// EN: Language switcher in navbar.
// ZH: 顶部语言切换下拉组件。
export function LanguageSwitcher({ currentLocale, label }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (locale: Locale) => {
    if (!pathname) return;

    const segments = pathname.split("/");
    segments[1] = locale;
    const nextPath = segments.join("/") || "/";

    try {
      localStorage.setItem("rbjt_locale", locale);
    } catch {
      // Ignore preference persistence errors in static mode.
    }

    router.push(nextPath);
  };

  return (
    <select
      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-100"
      aria-label={label ?? "Change language"}
      value={currentLocale}
      onChange={(e) => handleChange(e.target.value as Locale)}
    >
      {supportedLocales.map((loc) => (
        <option key={loc} value={loc} className="bg-white text-slate-900">
          {localeNames[loc]}
        </option>
      ))}
    </select>
  );
}
