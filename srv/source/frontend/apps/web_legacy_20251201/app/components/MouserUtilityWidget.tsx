"use client";

import { useState } from "react";
import type { Dictionary } from "../i18n/getDictionary";

export function MouserUtilityWidget({ dict }: { dict: Dictionary }) {
  const [visible, setVisible] = useState(true);
  const [query, setQuery] = useState("");
  const [lastSearch, setLastSearch] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setLastSearch(trimmed);
  };

  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => setVisible(true)}
        className="fixed right-4 top-24 z-30 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/15 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-900/30 backdrop-blur transition hover:border-white/40 hover:bg-white/25"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden />
        {dict.utility_widget_open}
      </button>
    );
  }

  return (
    <div className="fixed right-4 top-24 z-30 w-[min(96vw,640px)]">
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/85 p-4 text-sm text-slate-900 shadow-2xl shadow-blue-900/30 backdrop-blur">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 10% 20%, rgba(59,130,246,0.14), transparent 32%), radial-gradient(circle at 90% 10%, rgba(52,211,153,0.16), transparent 32%), radial-gradient(circle at 50% 90%, rgba(14,165,233,0.12), transparent 36%)",
          }}
          aria-hidden
        />

        <button
          type="button"
          onClick={() => setVisible(false)}
          className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-lg font-semibold text-slate-500 transition hover:border-slate-300 hover:text-slate-800"
          aria-label={dict.utility_widget_close}
        >
          ×
        </button>

        <div className="relative space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-700">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {dict.utility_widget_badge}
            </span>
            <span className="text-slate-400">|</span>
            <span>{dict.utility_widget_contact}</span>
            <span className="text-slate-400">|</span>
            <span className="text-blue-700 underline decoration-blue-200 underline-offset-4">
              {dict.utility_widget_feedback}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-700">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-800">
              {dict.utility_widget_language_currency}
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-800">{dict.utility_widget_location}</span>
            <span className="text-slate-400">|</span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
              {dict.utility_widget_account}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="relative" aria-label="Mouser style search">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="sr-only" htmlFor="utility-widget-query">
                {dict.utility_widget_search_placeholder}
              </label>
              <div className="flex w-full flex-1 items-stretch overflow-hidden rounded-full border border-slate-200 bg-white text-sm shadow-lg shadow-slate-300/40">
                <select
                  className="hidden h-full bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:inline-block"
                  aria-label="category"
                >
                  <option>{dict.utility_widget_search_all}</option>
                  <option>{dict.utility_widget_search_resources}</option>
                </select>
                <input
                  id="utility-widget-query"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-11 flex-1 px-3 text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
                  placeholder={dict.utility_widget_search_placeholder}
                />
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 px-4 text-xs font-semibold uppercase tracking-wide text-white transition hover:from-blue-600 hover:to-cyan-600"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <line x1="16.65" y1="16.65" x2="21" y2="21" />
                  </svg>
                  <span className="hidden sm:inline">{dict.utility_widget_search_button}</span>
                </button>
              </div>
            </div>
          </form>

          {lastSearch && (
            <p className="text-xs text-slate-600">
              {dict.utility_widget_recent_title}:
              <span className="ml-2 font-semibold text-slate-900">{lastSearch}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
