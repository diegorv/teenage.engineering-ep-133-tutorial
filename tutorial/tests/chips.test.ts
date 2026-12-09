import { describe, expect, it } from "vitest";
import { controlsInText, parseRich } from "../src/lib/chips";
import { createRegistry } from "../src/lib/registry";
import { controls } from "./fixtures";

const { resolve } = createRegistry(controls);

describe("parseRich", () => {
  it("splits text and control tokens", () => {
    const r = parseRich("segure [SHIFT] e aperte [SOUND].", resolve);
    expect(r.unknown).toEqual([]);
    expect(r.segments).toEqual([
      { kind: "text", text: "segure " },
      { kind: "control", id: "SHIFT", raw: "SHIFT" },
      { kind: "text", text: " e aperte " },
      { kind: "control", id: "SOUND", raw: "SOUND" },
      { kind: "text", text: "." },
    ]);
  });

  it("keeps the printed spelling for display", () => {
    const r = parseRich("[EDIT]", resolve);
    expect(r.segments).toEqual([{ kind: "control", id: "SOUND", raw: "EDIT" }]);
  });

  it("leaves unknown tokens as text and reports them", () => {
    const r = parseRich("aperte [FOO] agora", resolve);
    expect(r.unknown).toEqual(["FOO"]);
    expect(r.segments).toEqual([{ kind: "text", text: "aperte [FOO] agora" }]);
  });

  it("handles text without tokens and adjacent tokens", () => {
    expect(parseRich("sem botões", resolve).segments).toEqual([{ kind: "text", text: "sem botões" }]);
    expect(parseRich("[SHIFT][7]", resolve).segments.map((s) => s.kind)).toEqual(["control", "control"]);
  });

  it("parses symbol tokens", () => {
    expect(parseRich("[-] ou [+]", resolve).segments.filter((s) => s.kind === "control")).toHaveLength(2);
  });
});

describe("controlsInText", () => {
  it("returns unique ids in order of appearance", () => {
    expect(controlsInText("[SHIFT] + [SOUND], solte [SHIFT]", resolve)).toEqual(["SHIFT", "SOUND"]);
  });
});
