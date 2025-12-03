// EN: Load language dictionary JSON dynamically.
// ZH: 动态加载对应语言的 JSON 文案字典。

import { cache } from "react";
import { defaultLocale, isLocale, type Locale } from "./languages";

export type Dictionary = typeof import("./dictionaries/en.json");

type PartialDictionary = Partial<Dictionary>;

const loadDictionary = cache(async (lng: Locale): Promise<Dictionary> => {
  const [base, override] = await Promise.all([
    import("./dictionaries/en.json").then((m) => m.default),
    import(`./dictionaries/${lng}.json`)
      .then((m) => m.default as PartialDictionary)
      .catch(() => ({} as PartialDictionary)),
  ]);

  return {
    ...base,
    ...override,
  };
});

export async function getDictionary(lng: Locale): Promise<Dictionary> {
  const safeLocale = isLocale(lng) ? lng : defaultLocale;

  try {
    return await loadDictionary(safeLocale);
  } catch (error) {
    console.error("dictionary_load_fallback", error);
    return loadDictionary(defaultLocale);
  }
}
