import type ptBR from "../../locales/pt-BR.json";
import type { Locale } from "./locales";

/** One locale file: `ui` holds the app's own strings, `content` the text of content/ (see localize.ts). */
export type Messages = typeof ptBR;
export type Ui = Messages["ui"];

/** A UI string that depends on a count; every language has both forms, and `one` may equal `other`. */
export type PluralForms = { one: string; other: string };

/** Replaces each {name} in a UI string with its value. */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** The form for `count` by the language's CLDR plural rules, with {count} filled in. */
export function plural(forms: PluralForms, count: number, locale: Locale): string {
  return format(new Intl.PluralRules(locale).select(count) === "one" ? forms.one : forms.other, { count });
}
