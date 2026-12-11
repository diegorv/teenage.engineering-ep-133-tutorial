/** The languages of the tutorial. pt-BR is the source language; the others are translated from it. */
export const LOCALES = [
  { code: "pt-BR", name: "Português" },
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "ja", name: "日本語" },
  { code: "zh-CN", name: "简体中文" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];

/** The language of the page being run, set per build by vite.config.ts; env is absent when Node loads this file. */
export const LOCALE = (import.meta.env?.VITE_LOCALE ?? "pt-BR") as Locale;

/** Used when none of the browser's languages is supported. */
export const FALLBACK: Locale = "en";

const KEY = "ep133-tutorial-locale";

type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

const isLocale = (v: string | null): v is Locale => LOCALES.some((l) => l.code === v);

/** The first of the browser's languages (navigator.languages) that the tutorial has, matched by primary subtag. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const lang of languages) {
    const primary = lang.toLowerCase().split("-")[0];
    const hit = LOCALES.find((l) => l.code.toLowerCase().split("-")[0] === primary);
    if (hit) return hit.code;
  }
  return FALLBACK;
}

/** The language the reader picked before, else the browser's. */
export function loadLocale(storage: Storage, languages: readonly string[]): Locale {
  const saved = storage.getItem(KEY);
  return isLocale(saved) ? saved : detectLocale(languages);
}

export function saveLocale(storage: Storage, locale: Locale): void {
  storage.setItem(KEY, locale);
}

/**
 * The page of a language, as built by scripts/build.mjs: `<root>/<code>/index.html` plus the route (`#/...`).
 * `root` is "." from the site root and ".." from another language's page. index.html is explicit because a
 * folder does not open its index.html from file://.
 */
export function pageOf(locale: Locale, hash: string, root: "." | ".."): string {
  return `${root}/${locale}/index.html${hash}`;
}
