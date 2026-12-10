import type { SystemSetting } from "../content/schema";
import { fold } from "./combos";

/** Every whitespace-separated term must appear in the code, menu path or meaning, ignoring case and accents. */
export function matchSetting(s: SystemSetting, query: string): boolean {
  const text = fold([s.code, s.group, s.value, s.meaning].join(" "));
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((t) => text.includes(t));
}
