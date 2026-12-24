import en from "../locales/en.json";

export type TranslationKey = keyof typeof en;

export const t = (
  key: TranslationKey,
  values?: Record<string, string | number>,
): string =>
  en[key].replace(/\{\{(\w+)\}\}/g, (placeholder) => {
    const name = placeholder.slice(2, -2);
    const value = values?.[name];
    if (value === undefined) {
      throw new Error(`Missing "${name}" value for translation "${key}"`);
    }
    return String(value);
  });
