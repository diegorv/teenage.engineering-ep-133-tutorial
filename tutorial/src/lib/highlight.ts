import type { KeyStep } from "../content/schema";
import type { ControlHighlight, HardwareControlId } from "../vendor/loosand/tutorial-types";
import type { Registry } from "./registry";

/** The panel badge texts of the intents that have one, in the reader's language. */
export type BadgeLabels = Record<"power-on" | "plug" | "release" | "locate", string>;

const badge = (intent: KeyStep["intent"], labels: BadgeLabels): { intent: ControlHighlight["intent"]; label?: string } => {
  switch (intent) {
    case "press":
    case "hold":
    case "turn":
    case "slide":
      return { intent };
    case "double":
      return { intent: "press", label: "2×" };
    case "power-on":
      return { intent: "hold", label: labels[intent] };
    default:
      return { intent: "press", label: labels[intent] };
  }
};

/** Panel highlights for a list of keys; wildcards light every matching pad or group. */
export function highlightsFor(keys: KeyStep[], reg: Registry, labels: BadgeLabels): ControlHighlight[] {
  const out = new Map<string, ControlHighlight>();
  for (const k of keys) {
    const b = badge(k.intent, labels);
    for (const id of reg.expandStep(k)) {
      if (!out.has(id)) out.set(id, { id: id as HardwareControlId, ...b });
    }
  }
  return [...out.values()];
}
