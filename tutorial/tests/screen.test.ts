import { describe, expect, it } from "vitest";
import type { ScreenItem } from "../src/content/schema";
import { itemAtPath } from "../src/lib/screen";

const item = (id: string, paths?: string[]): ScreenItem => ({
  id,
  kind: paths ? "icon" : "message",
  name: id,
  meaning: "m",
  when: "w",
  paths,
  sources: [{ page: "screen", anchor: null, note: "fixture" }],
  provenance: "guide-image",
});
const items = [item("icon.battery", ["s-129-9"]), item("icon.copy", ["s-1-0", "s-1-1"]), item("msg.fmt")];

describe("itemAtPath", () => {
  it("finds the screen item a drawn path belongs to", () => {
    expect(itemAtPath(items, "s-129-9")?.id).toBe("icon.battery");
    expect(itemAtPath(items, "s-1-1")?.id).toBe("icon.copy");
  });

  it("finds nothing for a path no item uses", () => {
    expect(itemAtPath(items, "s-999-0")).toBeUndefined();
  });
});
