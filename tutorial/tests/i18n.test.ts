import { describe, expect, it } from "vitest";
import { detectLocale, loadLocale, pageOf, saveLocale } from "../src/i18n/locales";
import { localize } from "../src/i18n/localize";
import { format, plural } from "../src/i18n/messages";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

describe("detectLocale", () => {
  it("takes the first browser language it supports", () => {
    expect(detectLocale(["ko-KR", "ja-JP", "en-US"])).toBe("ja");
    expect(detectLocale(["es-MX"])).toBe("es");
    expect(detectLocale(["en-GB"])).toBe("en");
  });

  it("maps any Portuguese to pt-BR", () => {
    expect(detectLocale(["pt-BR"])).toBe("pt-BR");
    expect(detectLocale(["pt-PT"])).toBe("pt-BR");
    expect(detectLocale(["pt"])).toBe("pt-BR");
  });

  it("ignores case", () => {
    expect(detectLocale(["PT-br"])).toBe("pt-BR");
  });

  it("falls back to English", () => {
    expect(detectLocale(["ko-KR", "it"])).toBe("en");
    expect(detectLocale([])).toBe("en");
  });
});

describe("saved locale", () => {
  it("prefers the saved choice over the browser", () => {
    const s = memoryStorage();
    saveLocale(s, "es");
    expect(loadLocale(s, ["ja-JP"])).toBe("es");
  });

  it("detects when nothing valid is saved", () => {
    expect(loadLocale(memoryStorage(), ["ja-JP"])).toBe("ja");
    expect(loadLocale(memoryStorage({ "ep133-tutorial-locale": "klingon" }), ["es"])).toBe("es");
  });
});

describe("localize", () => {
  it("fills text into arrays of items by id, and into other arrays by position", () => {
    const structure = {
      combos: [
        { id: "a", keys: [{ control: "SHIFT" }] },
        { id: "b", keys: [] },
      ],
      settings: [{ code: "100", value: "off" }],
      lessons: [{ id: "l", steps: [{ id: "s1", expect: { display: "LOK" } }] }],
      functions: [{ comboId: "x" }, { comboId: "y" }],
    };
    const text = {
      combos: { b: { action: "B" }, a: { action: "A" } },
      settings: { "100": { meaning: "off!" } },
      lessons: { l: { title: "L", prerequisites: ["p"], steps: { s1: { text: "T", expect: { text: "E" } } } } },
      functions: [{ action: "X" }, { action: "Y" }],
    };
    expect(localize(structure, text)).toEqual({
      combos: [
        { id: "a", keys: [{ control: "SHIFT" }], action: "A" },
        { id: "b", keys: [], action: "B" },
      ],
      settings: [{ code: "100", value: "off", meaning: "off!" }],
      lessons: [{ id: "l", title: "L", prerequisites: ["p"], steps: [{ id: "s1", text: "T", expect: { display: "LOK", text: "E" } }] }],
      functions: [
        { comboId: "x", action: "X" },
        { comboId: "y", action: "Y" },
      ],
    });
  });

  it("does not mutate its inputs", () => {
    const structure = { combos: [{ id: "a" }] };
    localize(structure, { combos: { a: { action: "A" } } });
    expect(structure).toEqual({ combos: [{ id: "a" }] });
  });
});

describe("format", () => {
  it("replaces named placeholders", () => {
    expect(format("passo {n} de {total}", { n: 2, total: 9 })).toBe("passo 2 de 9");
  });
});

describe("plural", () => {
  const forms = { one: "{count} passo", other: "{count} passos" };

  it("picks the form by the language's plural rules", () => {
    expect(plural(forms, 1, "en")).toBe("1 passo");
    expect(plural(forms, 2, "en")).toBe("2 passos");
    expect(plural(forms, 0, "es")).toBe("0 passos");
    expect(plural(forms, 1, "ja")).toBe("1 passos");
  });
});

describe("pageOf", () => {
  it("links to the page of a language from the site root, keeping the route", () => {
    expect(pageOf("ja", "#/licoes/chop", ".")).toBe("./ja/index.html#/licoes/chop");
  });

  it("links to a sibling language page, with index.html so it also works from file://", () => {
    expect(pageOf("pt-BR", "", "..")).toBe("../pt-BR/index.html");
  });
});
