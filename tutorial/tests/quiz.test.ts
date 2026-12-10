import { describe, expect, it } from "vitest";
import type { KeyStep } from "../src/content/schema";
import { checkAnswer, clickCount, matchingCombos, shuffle } from "../src/lib/quiz";
import { createRegistry } from "../src/lib/registry";
import { combos, controls } from "./fixtures";

const reg = createRegistry(controls);
const keys = (id: string) => combos.find((c) => c.id === id)!.keys;

describe("checkAnswer", () => {
  it("accepts the keys in order", () => {
    expect(checkAnswer(["SHIFT", "SOUND"], keys("sound-edit"), reg)).toBe("correct");
  });

  it("reports a correct prefix as incomplete", () => {
    expect(checkAnswer([], keys("sound-edit"), reg)).toBe("incomplete");
    expect(checkAnswer(["SHIFT"], keys("sound-edit"), reg)).toBe("incomplete");
  });

  it("rejects wrong order, wrong control and extra presses", () => {
    expect(checkAnswer(["SOUND", "SHIFT"], keys("sound-edit"), reg)).toBe("wrong");
    expect(checkAnswer(["SHIFT", "ERASE"], keys("sound-edit"), reg)).toBe("wrong");
    expect(checkAnswer(["SHIFT", "SOUND", "SOUND"], keys("sound-edit"), reg)).toBe("wrong");
  });

  it("matches wildcards", () => {
    expect(checkAnswer(["ERASE", "PAD_ENTER"], keys("erase-sound"), reg)).toBe("correct");
    expect(checkAnswer(["MAIN", "PAD_7"], keys("project"), reg)).toBe("correct");
    expect(checkAnswer(["MAIN", "PAD_DOT"], keys("project"), reg)).toBe("wrong");
  });

  it("accepts any alternative at a position", () => {
    const k: KeyStep[] = [{ control: "SHIFT", intent: "hold" }, { control: "MINUS", intent: "press", or: ["PLUS"] }];
    expect(checkAnswer(["SHIFT", "PLUS"], k, reg)).toBe("correct");
    expect(checkAnswer(["SHIFT", "MINUS"], k, reg)).toBe("correct");
    expect(checkAnswer(["SHIFT", "SOUND"], k, reg)).toBe("wrong");
  });

  it("expects a double press as two presses", () => {
    expect(checkAnswer(["MAIN"], keys("commit"), reg)).toBe("incomplete");
    expect(checkAnswer(["MAIN", "MAIN"], keys("commit"), reg)).toBe("correct");
  });

  it("accepts keys pressed together in either order", () => {
    const k: KeyStep[] = [{ control: "SHIFT", intent: "press" }, { control: "SOUND", intent: "press", together: true }];
    expect(checkAnswer(["SHIFT", "SOUND"], k, reg)).toBe("correct");
    expect(checkAnswer(["SOUND", "SHIFT"], k, reg)).toBe("correct");
    expect(checkAnswer(["SOUND"], k, reg)).toBe("incomplete");
    expect(checkAnswer(["SOUND", "SOUND"], k, reg)).toBe("wrong");
  });
});

describe("matchingCombos", () => {
  it("finds the combos that the clicks complete", () => {
    expect(matchingCombos(["SHIFT", "SOUND"], combos, reg).map((c) => c.id)).toEqual(["sound-edit"]);
    expect(matchingCombos(["ERASE", "PAD_7"], combos, reg).map((c) => c.id)).toEqual(["erase-sound"]);
  });

  it("ignores combos the clicks only start", () => {
    expect(matchingCombos(["SHIFT"], combos, reg)).toEqual([]);
    expect(matchingCombos(["MAIN"], combos, reg)).toEqual([]);
  });
});

describe("clickCount", () => {
  it("counts a double press as two clicks", () => {
    expect(clickCount(keys("sound-edit"))).toBe(2);
    expect(clickCount(keys("commit"))).toBe(2);
    expect(clickCount(keys("gain"))).toBe(1);
  });
});

describe("shuffle", () => {
  it("returns every item once, in an order set by the random source", () => {
    const items = ["a", "b", "c", "d"];
    const out = shuffle(items, () => 0);
    expect([...out].sort()).toEqual(items);
    expect(out).not.toEqual(items);
    expect(items).toEqual(["a", "b", "c", "d"]);
  });
});
