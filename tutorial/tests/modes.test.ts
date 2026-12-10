import { describe, expect, it } from "vitest";
import type { Combo, ModeItem } from "../src/content/schema";
import { itemKeys } from "../src/lib/modes";

const combo = (id: string, keys: Combo["keys"]) => ({ id, keys }) as Combo;

describe("itemKeys", () => {
  it("joins the keys of the item's combos in order", () => {
    const item: ModeItem = { title: "b", text: "", comboIds: ["enter-number", "amp"] };
    const combos = [
      combo("amp", [{ control: "KNOB_X", intent: "turn" }]),
      combo("enter-number", [{ control: "SOUND", intent: "hold" }, { control: "PAD_ANY", intent: "press" }]),
    ];
    expect(itemKeys(item, combos)).toEqual([
      { control: "SOUND", intent: "hold" },
      { control: "PAD_ANY", intent: "press" },
      { control: "KNOB_X", intent: "turn" },
    ]);
  });
});
