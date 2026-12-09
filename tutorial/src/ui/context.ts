import { createContext, useContext } from "react";
import type { Content, KeyStep, PanelId } from "../content/schema";
import type { Registry } from "../lib/registry";
import type { HardwareControlId } from "../vendor/loosand/tutorial-types";
import type { PanelState } from "./Panel";

export interface AppCtx {
  content: Content;
  reg: Registry;
  /** Temporary highlight while hovering a chip or a row; null clears it. */
  hover(keys: KeyStep[] | null): void;
  /** Panel state requested by the current view. */
  setPanel(state: PanelState): void;
  /** The current view's handler for clicks on the panel. */
  setPanelClick(fn: ((id: HardwareControlId) => void) | null): void;
  go(hash: string): void;
  inspect(id: PanelId): void;
}

export const Ctx = createContext<AppCtx>(null!);
export const useApp = () => useContext(Ctx);
