import { SUPPORTED_LANGUAGES } from "./languages";
import { Locale } from "./i18n";

export function getInitialLocale(): Locale {
  if (typeof navigator !== "undefined") {
    const preferred = navigator.language.split("-")[0];
    if (SUPPORTED_LANGUAGES.includes(preferred as Locale)) {
      return preferred as Locale;
    }
  }
  return "zh";
}
