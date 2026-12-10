import type { Combo, KeyStep, ModeItem } from "../content/schema";

/** The keys of every combo an item of a mode lists, in order. */
export function itemKeys(item: ModeItem, combos: Combo[]): KeyStep[] {
  const byId = new Map(combos.map((c) => [c.id, c]));
  return item.comboIds.flatMap((id) => byId.get(id)?.keys ?? []);
}
