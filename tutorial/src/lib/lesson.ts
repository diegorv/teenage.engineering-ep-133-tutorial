import type { KeyStep, PanelId } from "../content/schema";
import type { Registry } from "./registry";

export interface StepClick {
  clicked: PanelId[];
  /** The control just clicked when it is not part of the step. */
  wrong: PanelId | null;
  /** Every key of the step has been clicked (any alternative or wildcard member counts). */
  complete: boolean;
}

/** A click on the panel during a lesson step. Order is not checked. */
export function clickStep(clicked: PanelId[], id: PanelId, controls: KeyStep[], reg: Registry): StepClick {
  const keys = controls.map((k) => reg.expandStep(k));
  if (!keys.some((ids) => ids.includes(id))) return { clicked, wrong: id, complete: false };
  const next = clicked.includes(id) ? clicked : [...clicked, id];
  return { clicked: next, wrong: null, complete: keys.every((ids) => ids.some((x) => next.includes(x))) };
}
