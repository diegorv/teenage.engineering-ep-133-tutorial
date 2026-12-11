// Every translation must match pt-BR, the source language: the same keys, the same list lengths,
// and the same panel controls in each string, so chips and lesson highlights stay right in every language.
import { describe, expect, it } from "vitest";
import controls from "../content/controls.json";
import type { Control } from "../src/content/schema";
import { LOCALES } from "../src/i18n/locales";
import { MESSAGES } from "../src/i18n/messages";
import { controlsInText } from "../src/lib/chips";
import { createRegistry } from "../src/lib/registry";

const reg = createRegistry(controls as unknown as Control[]);
const source = MESSAGES["pt-BR"];

/** Every leaf of a JSON tree, keyed by its path. */
function leaves(v: unknown, path = "", out = new Map<string, string>()): Map<string, string> {
  if (typeof v === "string") out.set(path, v);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${path}[${i}]`, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) leaves(x, path ? `${path}.${k}` : k, out);
  else out.set(path, `<${typeof v}>`);
  return out;
}

/** Placeholders such as {n} in UI strings. */
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const tokens = (s: string) => controlsInText(s, reg.resolve).sort();

const expected = leaves(source);

describe.each(LOCALES.filter((l) => l.code !== "pt-BR"))("locale $code", ({ code }) => {
  const actual = leaves(MESSAGES[code]);

  it("has exactly the keys of pt-BR", () => {
    expect([...actual.keys()].filter((k) => !expected.has(k))).toEqual([]);
    expect([...expected.keys()].filter((k) => !actual.has(k))).toEqual([]);
  });

  it("has no empty strings", () => {
    expect([...actual].filter(([, v]) => !v.trim()).map(([k]) => k)).toEqual([]);
  });

  it("names the same controls and placeholders as pt-BR in every string", () => {
    const diff: string[] = [];
    for (const [k, v] of expected) {
      const t = actual.get(k);
      if (t === undefined) continue;
      if (tokens(t).join() !== tokens(v).join()) diff.push(`${k}: [${tokens(t)}] vs pt-BR [${tokens(v)}]`);
      if (placeholders(t).join() !== placeholders(v).join()) diff.push(`${k}: {${placeholders(t)}} vs pt-BR {${placeholders(v)}}`);
    }
    expect(diff).toEqual([]);
  });
});
