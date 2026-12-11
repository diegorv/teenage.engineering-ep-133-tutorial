// content/ holds the language-neutral structure (ids, keys, sources); locales/<code>.json holds the text.
import concepts from "../../content/concepts.json";
import controls from "../../content/controls.json";
import modes from "../../content/modes.json";
import quiz from "../../content/quiz.json";
import scenarios from "../../content/scenarios.json";
import screen from "../../content/screen.json";
import situations from "../../content/situations.json";
import system from "../../content/system.json";
import type { Locale } from "../i18n/locales";
import { localize } from "../i18n/localize";
import { MESSAGES } from "../i18n/messages";
import type { Content } from "./schema";

const comboFiles = import.meta.glob("../../content/combos/*.json", { eager: true, import: "default" });
const lessonFiles = import.meta.glob<{ order: number }>("../../content/lessons/*.json", { eager: true, import: "default" });

const structure = {
  controls,
  combos: Object.values(comboFiles).flat(),
  modes,
  concepts,
  screen,
  system,
  lessons: Object.values(lessonFiles).sort((a, b) => a.order - b.order),
  scenarios,
  quiz,
  situations,
};

const cache = new Map<Locale, Content>();

/** The whole content in one language. */
export function contentFor(locale: Locale): Content {
  let c = cache.get(locale);
  if (!c) cache.set(locale, (c = localize(structure, MESSAGES[locale].content) as unknown as Content));
  return c;
}
