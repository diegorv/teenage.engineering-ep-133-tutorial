import type ptBR from "../../locales/pt-BR.json";
import { LOCALES, type Locale } from "./locales";

/** One locale file: `ui` holds the app's own strings, `content` the text of content/ (see localize.ts). */
export type Messages = typeof ptBR;
export type Ui = Messages["ui"];

const files = import.meta.glob<Messages>("../../locales/*.json", { eager: true, import: "default" });

export const MESSAGES = Object.fromEntries(LOCALES.map((l) => [l.code, files[`../../locales/${l.code}.json`]])) as Record<Locale, Messages>;

/** Replaces each {name} in a UI string with its value. */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
