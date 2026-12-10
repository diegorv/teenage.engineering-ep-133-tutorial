import { describe, expect, it } from "vitest";
import type { KeyStep } from "../src/content/schema";
import { clickStep, lessonParts } from "../src/lib/lesson";
import { createRegistry } from "../src/lib/registry";
import { controls } from "./fixtures";

const reg = createRegistry(controls);
const shiftSound: KeyStep[] = [{ control: "SHIFT", intent: "hold" }, { control: "SOUND", intent: "press" }];

describe("clickStep", () => {
  it("ticks off the controls of the step and completes when all are clicked", () => {
    const a = clickStep([], "SHIFT", shiftSound, reg);
    expect(a).toEqual({ clicked: ["SHIFT"], wrong: null, complete: false });
    const b = clickStep(a.clicked, "SOUND", shiftSound, reg);
    expect(b).toEqual({ clicked: ["SHIFT", "SOUND"], wrong: null, complete: true });
  });

  it("reports a control outside the step as wrong and keeps the ticks", () => {
    expect(clickStep(["SHIFT"], "ERASE", shiftSound, reg)).toEqual({ clicked: ["SHIFT"], wrong: "ERASE", complete: false });
  });

  it("is satisfied by any alternative or any member of a wildcard", () => {
    const k: KeyStep[] = [{ control: "MINUS", intent: "press", or: ["PLUS"] }, { control: "PAD_ANY", intent: "press" }];
    const a = clickStep([], "PLUS", k, reg);
    expect(a.complete).toBe(false);
    expect(clickStep(a.clicked, "PAD_7", k, reg)).toEqual({ clicked: ["PLUS", "PAD_7"], wrong: null, complete: true });
  });

  it("treats any click as wrong on a step without controls", () => {
    expect(clickStep([], "MAIN", [], reg)).toEqual({ clicked: [], wrong: "MAIN", complete: false });
  });
});

describe("lessonParts", () => {
  const step = (id: string, part?: string) => ({ id, text: "", controls: [], sources: [], provenance: "guide" as const, ...(part ? { part } : {}) });

  it("splits the steps where a part starts", () => {
    expect(lessonParts([step("a", "Ligar"), step("b"), step("c", "Gravar"), step("d")])).toEqual([
      { title: "Ligar", start: 0, end: 2 },
      { title: "Gravar", start: 2, end: 4 },
    ]);
  });

  it("has no parts when no step starts one", () => {
    expect(lessonParts([step("a"), step("b")])).toEqual([]);
  });
});
