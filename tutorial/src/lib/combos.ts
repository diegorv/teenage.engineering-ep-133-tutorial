import type { Combo, KeyStep, PanelId } from "../content/schema";
import type { Registry } from "./registry";

const MODIFIER_INTENTS = new Set(["hold", "power-on"]);

/** What goes between key i-1 and key i: "+" when pressed while the previous one is held or together with it, "→" when after it. */
export function joiner(keys: KeyStep[], i: number): "+" | "→" {
  return keys[i].together || MODIFIER_INTENTS.has(keys[i - 1].intent) ? "+" : "→";
}

/** For a held control, the other controls it combines with, and through which combos. */
export function partnersOf(held: PanelId, combos: Combo[], reg: Registry): Map<PanelId, Combo[]> {
  const out = new Map<PanelId, Combo[]>();
  for (const combo of combos) {
    const holds = combo.keys.some((k) => MODIFIER_INTENTS.has(k.intent) && reg.expandStep(k).includes(held));
    if (!holds) continue;
    for (const k of combo.keys) {
      for (const id of reg.expandStep(k)) {
        if (id === held) continue;
        const list = out.get(id) ?? [];
        if (!list.includes(combo)) list.push(combo);
        out.set(id, list);
      }
    }
  }
  return out;
}

export function combosForControl(id: PanelId, combos: Combo[], reg: Registry): Combo[] {
  return combos.filter((c) => c.keys.some((k) => reg.expandStep(k).includes(id)));
}

export function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Every whitespace-separated term must appear in the action, context, category or key labels. */
export function searchCombos(query: string, combos: Combo[], labelOf: (id: string) => string): Combo[] {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return combos;
  return combos.filter((c) => {
    const hay = fold([c.action, c.context, c.category, ...c.keys.flatMap((k) => [k.control, ...(k.or ?? [])].map((r) => `${labelOf(r)} ${r}`))].join(" "));
    return terms.every((t) => hay.includes(t));
  });
}
