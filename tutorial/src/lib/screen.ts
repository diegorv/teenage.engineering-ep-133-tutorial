import type { ScreenItem } from "../content/schema";

/** The screen item drawn by this path of the panel's screen (ids from ep133-screen-data.ts). */
export function itemAtPath(items: ScreenItem[], pathId: string): ScreenItem | undefined {
  return items.find((s) => s.paths?.includes(pathId));
}
