import { describe, expect, it } from "vitest";
import { createRegistry } from "../src/lib/registry";
import { controls } from "./fixtures";

const reg = createRegistry(controls);

describe("registry.resolve", () => {
  it.each([
    ["SHIFT", "SHIFT"],
    ["(SHIFT)", "SHIFT"],
    ["shift", "SHIFT"],
    ["GROUPA", "GROUP_A"],
    ["group A", "GROUP_A"],
    ["GROUP_A", "GROUP_A"],
    ["A", "GROUP_A"],
    ["7", "PAD_7"],
    [".", "PAD_DOT"],
    ["ENTER", "PAD_ENTER"],
    ["KNOBX", "KNOB_X"],
    ["X", "KNOB_X"],
    ["-", "MINUS"],
    ["−", "MINUS"],
    ["+", "PLUS"],
    ["PLUS", "PLUS"],
  ])("resolves %s to %s", (token, id) => {
    expect(reg.resolve(token)).toBe(id);
  });

  it("resolves the printed secondary label to its button", () => {
    expect(reg.resolve("EDIT")).toBe("SOUND");
    expect(reg.resolve("COMMIT")).toBe("MAIN");
  });

  it.each([
    ["PAD", "PAD_ANY"],
    ["PAD_ANY", "PAD_ANY"],
    ["0-9", "PAD_DIGIT"],
    ["PAD_DIGIT", "PAD_DIGIT"],
    ["GROUP", "GROUP_ANY"],
  ])("resolves wildcard %s to %s", (token, id) => {
    expect(reg.resolve(token)).toBe(id);
  });

  it("lets a primary label win over another button's secondary label", () => {
    const r = createRegistry([
      { ...controls[1], id: "FX", label: "FX", secondaryLabel: "OUTPUT" },
      { ...controls[1], id: "OUTPUT", label: "OUTPUT", secondaryLabel: undefined },
    ]);
    expect(r.resolve("OUTPUT")).toBe("OUTPUT");
    expect(r.resolve("FX")).toBe("FX");
  });

  it("returns null for unknown tokens", () => {
    expect(reg.resolve("BANANA")).toBeNull();
    expect(reg.resolve("")).toBeNull();
  });

  it("rejects an alias claimed by two controls", () => {
    expect(() =>
      createRegistry([
        { ...controls[0], aliases: ["X"] },
        controls[8],
      ]),
    ).toThrow(/X/);
  });

  it("looks up a control by id", () => {
    expect(reg.get("SOUND")?.secondaryLabel).toBe("EDIT");
    expect(reg.get("PAD_ANY")).toBeUndefined();
  });

  it("expands wildcards to concrete panel ids", () => {
    expect(reg.expand("SHIFT")).toEqual(["SHIFT"]);
    expect(reg.expand("GROUP_ANY")).toEqual(["GROUP_A", "GROUP_B", "GROUP_C", "GROUP_D"]);
    expect(reg.expand("PAD_DIGIT")).toHaveLength(10);
    expect(reg.expand("PAD_DIGIT")).not.toContain("PAD_DOT");
    expect(reg.expand("PAD_ANY")).toHaveLength(12);
  });
});
