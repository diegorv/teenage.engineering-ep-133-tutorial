import { describe, expect, it } from "vitest";
import { highlightsFor } from "../src/lib/highlight";
import { createRegistry } from "../src/lib/registry";
import { controls } from "./fixtures";

const reg = createRegistry(controls);
const labels = { "power-on": "AO LIGAR", plug: "CONECTE", release: "SOLTE", locate: "AQUI" };

describe("highlightsFor", () => {
  it("maps intents to panel badges", () => {
    expect(
      highlightsFor(
        [
          { control: "SHIFT", intent: "hold" },
          { control: "MAIN", intent: "double" },
          { control: "ERASE", intent: "power-on" },
        ],
        reg,
        labels,
      ),
    ).toEqual([
      { id: "SHIFT", intent: "hold" },
      { id: "MAIN", intent: "press", label: "2×" },
      { id: "ERASE", intent: "hold", label: "AO LIGAR" },
    ]);
  });

  it("labels cable connections", () => {
    expect(highlightsFor([{ control: "SHIFT", intent: "plug" }], reg, labels)).toEqual([{ id: "SHIFT", intent: "press", label: "CONECTE" }]);
  });

  it("labels a control to release and a control to find", () => {
    expect(highlightsFor([{ control: "SHIFT", intent: "release" }, { control: "MAIN", intent: "locate" }], reg, labels)).toEqual([
      { id: "SHIFT", intent: "press", label: "SOLTE" },
      { id: "MAIN", intent: "press", label: "AQUI" },
    ]);
  });

  it("lights alternatives too", () => {
    expect(highlightsFor([{ control: "MINUS", intent: "press", or: ["PLUS"] }], reg, labels).map((h) => h.id)).toEqual(["MINUS", "PLUS"]);
  });

  it("expands wildcards and keeps the first intent per control", () => {
    const h = highlightsFor([{ control: "SHIFT", intent: "hold" }, { control: "GROUP_ANY", intent: "press" }, { control: "SHIFT", intent: "press" }], reg, labels);
    expect(h.map((x) => x.id)).toEqual(["SHIFT", "GROUP_A", "GROUP_B", "GROUP_C", "GROUP_D"]);
    expect(h[0].intent).toBe("hold");
  });
});
