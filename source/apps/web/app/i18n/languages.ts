// EN: Central language configuration (supported locales, default locale, names).
// ZH: 语言配置中心（支持的语言列表、默认语言、语言名称）。

export const supportedLocales = [
  "en", // English
  "zh", // 简体中文
  "es", // Español
  "fr", // Français
  "ar", // العربية
  "pt", // Português
  "ru", // Русский
  "de", // Deutsch
  "ja", // 日本語
  "ko", // 한국어
] as const;

export type Locale = (typeof supportedLocales)[number];

export const defaultLocale: Locale = "en";

// EN: Return a safe locale value even when the input is missing or invalid.
// ZH: 统一处理语言参数，输入缺失或非法时返回默认语言。
export function resolveLocale(value?: string | null): Locale {
  return isLocale(value ?? undefined) ? (value as Locale) : defaultLocale;
}

export const localeNames: Record<Locale, string> = {
  en: "English",
  zh: "简体中文",
  es: "Español",
  fr: "Français",
  ar: "العربية",
  pt: "Português",
  ru: "Русский",
  de: "Deutsch",
  ja: "日本語",
  ko: "한국어",
};

// EN: Helper to check if a string is a valid locale.
// ZH: 判断字符串是否是合法语言码。
export function isLocale(value: string | undefined): value is Locale {
  if (!value) return false;
  return (supportedLocales as readonly string[]).includes(value);
}

export const staticLocaleParams = supportedLocales.map((lng) => ({ lng }));
