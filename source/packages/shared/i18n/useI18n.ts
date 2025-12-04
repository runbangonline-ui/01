import { getDictionary as baseGetDictionary, type Dictionary, type Locale } from "../../i18n/i18n";
import { getInitialLocale as baseGetInitialLocale } from "../../i18n/useI18n";

function translate(dictionary: Dictionary, key: string): string {
  if (!key) return "";
  if (key in dictionary) {
    return dictionary[key];
  }

  const underscoredKey = key.replace(/\./g, "_");
  if (underscoredKey in dictionary) {
    return dictionary[underscoredKey];
  }

  return key;
}

export function useI18n(locale?: Locale) {
  const resolvedLocale = locale ?? baseGetInitialLocale();
  const dictionary = baseGetDictionary(resolvedLocale);

  return {
    t: (key: string) => translate(dictionary, key),
    locale: resolvedLocale,
    dictionary,
  };
}

export const getDictionary = baseGetDictionary;
export const getInitialLocale = baseGetInitialLocale;
