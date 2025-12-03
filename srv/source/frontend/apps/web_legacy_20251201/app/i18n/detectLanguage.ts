// EN: Detect locale from HTTP request (Accept-Language, geo, etc.).
// ZH: 从 HTTP 请求中检测用户语言（请求头、地理信息等）。

import type { NextRequest } from "next/server";
import { supportedLocales, defaultLocale, type Locale } from "./languages";

const countryToLocale: Record<string, Locale> = {
  CN: "zh",
  HK: "zh",
  TW: "zh",
  MO: "zh",
  FR: "fr",
  DE: "de",
  BR: "pt",
  PT: "pt",
  MX: "es",
  ES: "es",
  AR: "es",
  CL: "es",
  PE: "es",
  KR: "ko",
  JP: "ja",
  RU: "ru",
  AE: "ar",
  SA: "ar",
  QA: "ar",
  KW: "ar",
  US: "en",
  GB: "en",
  AU: "en",
  CA: "en",
  SG: "en",
};

export function detectLocaleFromRequest(req: NextRequest): Locale {
  const header = req.headers.get("accept-language");
  if (header) {
    const detected = matchFromAcceptLanguage(header);
    if (detected) return detected;
  }

  const countryHeader =
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("x-geo-country");

  if (countryHeader) {
    const mapped = countryToLocale[countryHeader.toUpperCase()];
    if (mapped) return mapped;
  }

  // EN: Here you could add GeoIP / Cloudflare country detection logic.
  // ZH: 这里可以接入 GeoIP / Cloudflare 国家代码与语言映射。

  return defaultLocale;
}

function matchFromAcceptLanguage(header: string): Locale | null {
  const raw = header
    .split(",")
    .map((part) => part.split(";")[0].trim().toLowerCase())
    .filter(Boolean);

  for (const lang of raw) {
    const base = lang.split("-")[0];

    const fullMatch = supportedLocales.find((l) => l === lang);
    if (fullMatch) return fullMatch as Locale;

    const baseMatch = supportedLocales.find((l) => l === base);
    if (baseMatch) return baseMatch as Locale;
  }

  return null;
}
