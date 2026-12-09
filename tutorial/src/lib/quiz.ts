import type { KeyStep, PanelId } from "../content/schema";
import type { Registry } from "./registry";

export type AnswerState = "correct" | "incomplete" | "wrong";

/**
 * Compares clicks on the panel with a combo, in order. A double press counts as two clicks.
 * A key marked `together` joins the key before it into a group whose keys may be clicked in any order.
 */
export function checkAnswer(pressed: PanelId[], keys: KeyStep[], reg: Registry): AnswerState {
  const expected = keys.flatMap((k) => (k.intent === "double" ? [k, k] : [k]));
  if (pressed.length > expected.length) return "wrong";
  for (let start = 0; start < pressed.length; ) {
    let end = start + 1;
    while (end < expected.length && expected[end].together) end++;
    const left = expected.slice(start, end);
    for (const click of pressed.slice(start, end)) {
      const match = left.findIndex((k) => reg.expandStep(k).includes(click));
      if (match < 0) return "wrong";
      left.splice(match, 1);
    }
    start = end;
  }
  return pressed.length === expected.length ? "correct" : "incomplete";
}
