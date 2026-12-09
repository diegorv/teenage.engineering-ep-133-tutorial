import { describe, expect, it } from "vitest";
import type { Combo, KeyStep } from "../src/content/schema";
import { combosForControl, joiner, partnersOf, searchCombos } from "../src/lib/combos";
import { createRegistry } from "../src/lib/registry";
import { combos, controls } from "./fixtures";

const reg = createRegistry(controls);

describe("partnersOf", () => {
  it("lists the controls a held modifier combines with", () => {
    const p = partnersOf("SHIFT", combos, reg);
    expect([...p.keys()].sort()).toEqual(["GROUP_A", "SOUND"]);
    expect(p.get("SOUND")?.map((c) => c.id)).toEqual(["sound-edit"]);
  });

  it("expands wildcard partners to every matching pad", () => {
    const p = partnersOf("ERASE", combos, reg);
    expect(p.size).toBe(12);
    expect(p.get("PAD_7")?.map((c) => c.id)).toEqual(["erase-sound"]);
  });

  it("ignores combos where the control is only pressed", () => {
    expect(partnersOf("SOUND", combos, reg).size).toBe(0);
  });
});

describe("alternatives", () => {
  it("count as partners and as related controls", () => {
    const nudge: Combo = { ...combos[0], id: "nudge", keys: [{ control: "SHIFT", intent: "hold" }, { control: "MINUS", intent: "press", or: ["PLUS"] }] };
    const list = [...combos, nudge];
    expect(partnersOf("SHIFT", list, reg).get("PLUS")?.map((c) => c.id)).toEqual(["nudge"]);
    expect(combosForControl("PLUS", list, reg).map((c) => c.id)).toEqual(["nudge"]);
  });
});

describe("combosForControl", () => {
  it("finds combos by concrete id, including wildcards", () => {
    expect(combosForControl("PAD_7", combos, reg).map((c) => c.id)).toEqual(["erase-sound", "project"]);
    expect(combosForControl("PAD_DOT", combos, reg).map((c) => c.id)).toEqual(["erase-sound"]);
    expect(combosForControl("SHIFT", combos, reg).map((c) => c.id)).toEqual(["sound-edit", "new-pattern"]);
  });
});

describe("searchCombos", () => {
  const label = (id: string) => reg.get(id)?.label ?? id;

  it("returns everything for an empty query", () => {
    expect(searchCombos("  ", combos, label)).toHaveLength(combos.length);
  });

  it("matches all terms, ignoring case and accents", () => {
    expect(searchCombos("PATTERN novo", combos, label).map((c) => c.id)).toEqual(["new-pattern"]);
    expect(searchCombos("commit", combos, label).map((c) => c.id)).toEqual(["commit"]);
    expect(searchCombos("ganho", combos, label).map((c) => c.id)).toEqual(["gain"]);
    expect(searchCombos("canção", [{ ...combos[0], action: "Cancao" }], label)).toHaveLength(1);
  });

  it("matches key labels", () => {
    expect(searchCombos("shift sound", combos, label).map((c) => c.id)).toEqual(["sound-edit"]);
  });
});

describe("joiner", () => {
  it("joins a key to a held key with + and otherwise with →", () => {
    const k: KeyStep[] = [{ control: "RECORD", intent: "press" }, { control: "SHIFT", intent: "hold" }, { control: "PLUS", intent: "press" }];
    expect([joiner(k, 1), joiner(k, 2)]).toEqual(["→", "+"]);
  });

  it("uses + for keys pressed together and for keys held at power-on", () => {
    expect(joiner([{ control: "RECORD", intent: "press" }, { control: "PLAY", intent: "press", together: true }], 1)).toBe("+");
    expect(joiner([{ control: "SHIFT", intent: "power-on" }, { control: "ERASE", intent: "power-on" }], 1)).toBe("+");
  });
});
