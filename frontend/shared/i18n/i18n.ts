import en from "./en.json";
import zh from "./zh.json";
import { SUPPORTED_LANGUAGES } from "./languages";

export type Locale = (typeof SUPPORTED_LANGUAGES)[number];
export type Dictionary = Record<string, string>;

const dictionaries: Record<Locale, Dictionary> = {
  en,
  zh,
};

export function getDictionary(locale: Locale = "en"): Dictionary {
  return dictionaries[locale] ?? dictionaries.en;
}
