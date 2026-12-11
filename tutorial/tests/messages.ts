// Every locale file, for tests. The app itself is built once per language and imports only its own.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { LOCALES, type Locale } from "../src/i18n/locales";
import type { Messages } from "../src/i18n/messages";

export const MESSAGES = Object.fromEntries(
  LOCALES.map((l) => [l.code, JSON.parse(readFileSync(join(__dirname, "..", "locales", `${l.code}.json`), "utf8"))]),
) as Record<Locale, Messages>;
