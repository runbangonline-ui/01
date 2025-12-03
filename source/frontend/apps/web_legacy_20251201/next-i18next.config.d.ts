declare const config: {
  i18n: {
    defaultLocale: string;
    locales: readonly string[];
  };
  reloadOnPrerender: boolean;
  fallbackLng: string;
};

export const LOCALES: readonly string[];
export default config;
