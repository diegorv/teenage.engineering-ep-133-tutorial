import { describe, expect, it } from "vitest";
import type { SystemSetting } from "../src/content/schema";
import { matchSetting } from "../src/lib/system";

const setting = (code: string, group: string, value: string, meaning: string): SystemSetting => ({
  code,
  group,
  value,
  meaning,
  isDefault: false,
  sources: [{ page: "system", anchor: null, note: "fixture" }],
  provenance: "guide",
});
const settings = [
  setting("301", "pad vel", "hi", "Velocity ligada, para toque leve."),
  setting("401", "seq met", "on", "O metrônomo toca também durante a reprodução."),
  setting("510", "smp usb", "rec", "Entrada USB só para o sampler."),
];
const find = (q: string) => settings.filter((s) => matchSetting(s, q)).map((s) => s.code);

describe("matchSetting", () => {
  it("keeps every setting for an empty query", () => {
    expect(find("  ")).toEqual(["301", "401", "510"]);
  });

  it("finds a setting by its code", () => {
    expect(find("301")).toEqual(["301"]);
  });

  it("finds by words without accents or case, all terms required", () => {
    expect(find("metronomo")).toEqual(["401"]);
    expect(find("PAD vel")).toEqual(["301"]);
    expect(find("pad usb")).toEqual([]);
  });
});
