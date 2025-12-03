"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Dictionary } from "../i18n/getDictionary";
import type { Locale } from "../i18n/languages";

const LazyAssistant = dynamic(() => import("./AIChatAssistant").then((m) => m.AIAssistant), {
  ssr: false,
});

export function AIAssistantLauncher({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [enabled, setEnabled] = useState(false);

  if (!enabled) {
    return (
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        <button
          type="button"
          onClick={() => setEnabled(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-400/40 transition hover:shadow-cyan-400/60"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden />
          {dict.assistant_cta}
        </button>
      </div>
    );
  }

  return <LazyAssistant locale={locale} dict={dict} initiallyOpen />;
}
