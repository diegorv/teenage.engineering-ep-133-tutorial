import type { Combo, KeyStep, PanelId } from "../content/schema";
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

/** Combos that the clicks complete exactly, used to tell a learner what a wrong answer does instead. */
export function matchingCombos(pressed: PanelId[], combos: Combo[], reg: Registry): Combo[] {
  return combos.filter((c) => checkAnswer(pressed, c.keys, reg) === "correct");
}

/** Clicks needed to answer with these keys; a double press counts twice, as in `checkAnswer`. */
export function clickCount(keys: KeyStep[]): number {
  return keys.reduce((n, k) => n + (k.intent === "double" ? 2 : 1), 0);
}

/** A shuffled copy (Fisher–Yates). `rand` returns a number in [0, 1), like Math.random. */
export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
