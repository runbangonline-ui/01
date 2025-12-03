type PreferenceCookieOptions = {
  maxAge?: number;
  path?: string;
  sameSite?: "lax" | "strict" | "none";
  httpOnly?: boolean;
  secure?: boolean;
};

export const LOCALE_COOKIE = "rbjt_locale";
export const CURRENCY_COOKIE = "rbjt_currency";

const ONE_YEAR = 60 * 60 * 24 * 365;

export const localeCurrencyMap = {
  en: "USD",
  zh: "CNY",
  es: "EUR",
  fr: "EUR",
  ar: "AED",
  pt: "EUR",
  ru: "RUB",
  de: "EUR",
  ja: "JPY",
  ko: "KRW",
} as const;

export function buildPreferenceCookieOptions(): PreferenceCookieOptions {
  return {
    maxAge: ONE_YEAR,
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };
}
