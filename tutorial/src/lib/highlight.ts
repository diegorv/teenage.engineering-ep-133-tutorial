import type { KeyStep } from "../content/schema";
import type { ControlHighlight, HardwareControlId } from "../vendor/loosand/tutorial-types";
import type { Registry } from "./registry";

const BADGE: Partial<Record<KeyStep["intent"], { intent: ControlHighlight["intent"]; label?: string }>> = {
  press: { intent: "press" },
  hold: { intent: "hold" },
  turn: { intent: "turn" },
  slide: { intent: "slide" },
  double: { intent: "press", label: "2×" },
  "power-on": { intent: "hold", label: "AO LIGAR" },
  plug: { intent: "press", label: "CONECTE" },
  release: { intent: "press", label: "SOLTE" },
  locate: { intent: "press", label: "AQUI" },
};

/** Panel highlights for a list of keys; wildcards light every matching pad or group. */
export function highlightsFor(keys: KeyStep[], reg: Registry): ControlHighlight[] {
  const out = new Map<string, ControlHighlight>();
  for (const k of keys) {
    const b = BADGE[k.intent]!;
    for (const id of reg.expandStep(k)) {
      if (!out.has(id)) out.set(id, { id: id as HardwareControlId, ...b });
    }
  }
  return [...out.values()];
}
