"use client";

import Image from "next/image";
import { useState } from "react";
import type { Dictionary } from "../i18n/getDictionary";

// EN: Floating WeChat customer service widget with QR code.
// ZH: 浮动的微信客服二维码小窗组件。
export function WeChatServiceWidget({ dict }: { dict: Dictionary }) {
  const [expanded, setExpanded] = useState(false);

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white px-3 py-2 text-sky-700 shadow-lg shadow-sky-200/70 transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50 md:top-28 md:bottom-auto"
        aria-label={dict.wechat_service_reopen}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21c-4.97 0-9-3.3-9-7.37 0-2.47 1.58-4.77 4.07-6.1-.18-.73.02-1.52.59-2.05.8-.76 2.1-.76 2.9 0a2.41 2.41 0 0 1 .63 1.03 8.5 8.5 0 0 1 1.81-.2 8.4 8.4 0 0 1 1.82.2 2.34 2.34 0 0 1 .62-1.02c.8-.76 2.1-.76 2.9 0 .56.54.76 1.32.58 2.05C19.42 8.86 21 11.16 21 13.63 21 17.7 16.97 21 12 21Z"
          />
        </svg>
        <span className="text-xs font-semibold leading-4">{dict.wechat_service_title}</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[calc(100%-2rem)] max-w-[280px] md:top-28 md:bottom-auto md:w-[min(220px,88vw)]">
      <div className="relative overflow-hidden rounded-2xl border border-sky-100 bg-white p-3 text-slate-900 shadow-xl shadow-sky-100/70">
        <div
          className="pointer-events-none absolute inset-0 opacity-70 motion-reduce:hidden"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(59,130,246,0.14), transparent 38%), radial-gradient(circle at 80% 10%, rgba(56,189,248,0.16), transparent 36%), radial-gradient(circle at 50% 85%, rgba(14,165,233,0.12), transparent 32%)",
          }}
          aria-hidden
        />

        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="absolute -right-2 -top-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-sky-100 bg-white text-xs font-semibold text-slate-500 shadow-sm shadow-sky-100 transition hover:scale-105 hover:text-slate-700"
          aria-label={dict.wechat_service_reopen}
        >
          ×
        </button>

        <div className="relative space-y-3 text-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            {dict.wechat_service_title}
          </div>

          <p className="text-[11px] text-slate-500">{dict.wechat_service_subtitle}</p>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 to-white p-1.5 shadow-inner shadow-slate-100">
            <Image
              src="/assets/wechat-service-qr.svg"
              alt={dict.wechat_service_title}
              width={160}
              height={160}
              className="h-auto w-full"
              loading="lazy"
            />
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-sky-50 px-2.5 py-1.5 text-[11px] font-semibold text-sky-800">
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7l-4 4Z" />
            </svg>
            {dict.wechat_service_hint}
          </div>
        </div>
      </div>
    </div>
  );
}
