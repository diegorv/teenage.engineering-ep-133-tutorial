import type { KeyStep, PanelId } from "../content/schema";
import type { Registry } from "./registry";

export type AnswerState = "correct" | "incomplete" | "wrong";

/** Compares clicks on the panel with a combo, in order. A double press counts as two clicks. */
export function checkAnswer(pressed: PanelId[], keys: KeyStep[], reg: Registry): AnswerState {
  const expected = keys.flatMap((k) => (k.intent === "double" ? [k, k] : [k]));
  if (pressed.length > expected.length) return "wrong";
  for (let i = 0; i < pressed.length; i++) {
    if (!reg.expandStep(expected[i]).includes(pressed[i])) return "wrong";
  }
  return pressed.length === expected.length ? "correct" : "incomplete";
}
