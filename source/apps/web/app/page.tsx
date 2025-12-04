// Updated by Codex – Static Export Compatibility Fix v1.0
"use client";

import { useEffect } from "react";
import { defaultLocale } from "./i18n/languages";

export const dynamic = "force-static";

export default function Page() {
  useEffect(() => {
    window.location.replace(`/${defaultLocale}`);
  }, []);

  // 国际站首页走默认语言路径（例如 /en），保持与多语言目录一致
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-24 text-center text-slate-800">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-500">RBJT Global</p>
        <h1 className="text-2xl font-semibold">Redirecting to the default experience…</h1>
        <p className="text-sm text-slate-600">
          If you are not redirected automatically, please visit <a className="text-amber-600" href={`/${defaultLocale}`}>
            /{defaultLocale}
          </a>
          .
        </p>
      </div>
    </main>
  );
}
