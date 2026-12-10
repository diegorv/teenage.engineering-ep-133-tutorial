import { describe, expect, it } from "vitest";
import type { Content } from "../src/content/schema";
import { validateContent } from "../src/lib/validate";
import { combos, controls } from "./fixtures";

const anchors = { modes: new Set(["8.3-main"]), "get-started": new Set(["7.1-make-a-beat-from-scratch"]) };
const src = [{ page: "modes" as const, anchor: "8.3-main" }];

function valid(): Content {
  return structuredClone({
    controls,
    combos,
    modes: [{ id: "main", name: "MAIN", enter: [{ control: "MAIN", intent: "press" }], summary: "aperte [MAIN]", items: [{ title: "t", text: "x", comboIds: ["commit"] }], sources: src, provenance: "guide" }],
    concepts: [{ id: "pattern", term: "pattern", termEn: "pattern", summary: "s", body: "b", numbers: [], related: [], sources: src, provenance: "guide" }],
    screen: [{ id: "icon.rec", kind: "icon", family: "sequenciador", name: "REC", meaning: "m", when: "w", sources: src, provenance: "guide-image" }],
    system: { settings: [], effects: [], topics: [{ id: "t", title: "t", body: "b", comboIds: ["commit"], sources: src, provenance: "guide" }] },
    lessons: [
      {
        id: "first-beat", order: 1, title: "Primeiro beat", level: 1, goal: "g", minutes: 10, prerequisites: [], sources: src,
        steps: [
          { id: "s1", text: "segure [SHIFT] e aperte [SOUND]", controls: [{ control: "SHIFT", intent: "hold" }, { control: "SOUND", intent: "press" }], expect: { text: "x", icons: ["icon.rec"] }, sources: src, provenance: "guide" },
          { id: "s2", text: "aperte qualquer [PAD]", controls: [{ control: "PAD_ANY", intent: "press" }], sources: src, provenance: "guide" },
        ],
      },
    ],
    scenarios: [
      {
        id: "undo", group: "desfazer", title: "Errei, e agora?", summary: "s", comboIds: ["commit"], sources: src, provenance: "guide",
        steps: [{ text: "segure [SHIFT] e aperte [SOUND]", controls: [{ control: "SHIFT", intent: "hold" }, { control: "SOUND", intent: "press" }] }],
      },
    ],
    quiz: [{ id: "q1", question: "Como entrar no SOUND EDIT?", comboId: "sound-edit" }],
    situations: [{ id: "tocando", title: "Tocando", screen: { icons: ["icon.rec"], text: "o play acende" }, sources: src, provenance: "guide" }],
  } satisfies Content);
}

describe("validateContent", () => {
  it("accepts valid content", () => {
    expect(validateContent(valid(), anchors)).toEqual([]);
  });

  it("reports duplicate ids", () => {
    const c = valid();
    c.combos.push(c.combos[0]);
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/duplicate.*sound-edit/));
  });

  it("reports unknown pages and anchors", () => {
    const c = valid();
    c.concepts[0].sources = [{ page: "modes", anchor: "9.9-nope" }];
    c.screen[0].sources = [{ page: "nope" as never, anchor: null }];
    const errors = validateContent(c, anchors);
    expect(errors).toContainEqual(expect.stringMatching(/9\.9-nope/));
    expect(errors).toContainEqual(expect.stringMatching(/page.*nope/));
  });

  it("requires a note on a source without an anchor", () => {
    const c = valid();
    c.concepts[0].sources = [{ page: "modes", anchor: null }];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/concept pattern: modes source without anchor needs a note/));
    c.concepts[0].sources = [{ page: "modes", anchor: null, note: "Seção sem id." }];
    expect(validateContent(c, anchors)).toEqual([]);
  });

  it("requires a guide source unless the item is from the cheat sheet or inferred", () => {
    const c = valid();
    c.concepts[0].sources = [];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/concept pattern.*no source/));
    c.concepts[0].provenance = "cheatsheet";
    expect(validateContent(c, anchors)).toEqual([]);
  });

  it("accepts facts seen in a TE web app and rejects unknown provenances", () => {
    const c = valid();
    c.concepts[0].provenance = "app";
    c.concepts[0].sources = [];
    expect(validateContent(c, anchors)).toEqual([]);
    c.lessons[0].steps[0].provenance = "nope" as never;
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/lesson first-beat\/s1: unknown provenance nope/));
  });

  it("checks scenario cards like lesson steps", () => {
    const c = valid();
    c.scenarios.push(structuredClone(c.scenarios[0]));
    c.scenarios[1].steps = [];
    c.scenarios[0].comboIds = ["nope"];
    c.scenarios[0].steps[0].controls = [{ control: "SHIFT", intent: "hold" }];
    c.scenarios[0].group = "nope" as never;
    const errors = validateContent(c, anchors);
    expect(errors).toContainEqual(expect.stringMatching(/duplicate scenario id: undo/));
    expect(errors).toContainEqual(expect.stringMatching(/scenario undo: no steps/));
    expect(errors).toContainEqual(expect.stringMatching(/scenario undo.*unknown combo nope/));
    expect(errors).toContainEqual(expect.stringMatching(/scenario undo.*SOUND is named but not highlighted/));
    expect(errors).toContainEqual(expect.stringMatching(/scenario undo: unknown group nope/));
  });

  it("checks what the screen shows on a scenario step", () => {
    const c = valid();
    c.scenarios[0].steps[0].expect = { display: "SAV", text: "o visor mostra SAV", icons: ["icon.rec"] };
    expect(validateContent(c, anchors)).toEqual([]);
    c.scenarios[0].steps[0].expect = { text: "aperte [BANANA]", icons: ["icon.nope"] };
    const errors = validateContent(c, anchors);
    expect(errors).toContainEqual(expect.stringMatching(/scenario undo\/step 1: unknown screen item icon\.nope/));
    expect(errors).toContainEqual(expect.stringMatching(/scenario undo\/step 1: unknown control token \[BANANA\]/));
  });

  it("reports unknown controls on screen items", () => {
    const c = valid();
    c.screen[0].controls = ["RECORD"];
    expect(validateContent(c, anchors)).toEqual([]);
    c.screen[0].controls = ["BANANA" as never];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/screen icon\.rec.*BANANA/));
  });

  it("requires a known family on icons and none on other screen items", () => {
    const c = valid();
    delete c.screen[0].family;
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/screen icon\.rec: icon needs a family/));
    c.screen[0].family = "banana" as never;
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/screen icon\.rec: unknown family banana/));
    c.screen[0] = { ...c.screen[0], kind: "message", family: "modos" };
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/screen icon\.rec: only icons have a family/));
  });

  it("reports unknown control tokens in rich text", () => {
    const c = valid();
    c.concepts[0].body = "aperte [BANANA]";
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/BANANA/));
  });

  it("reports unknown control tokens in concept numbers", () => {
    const c = valid();
    c.concepts[0].numbers = ["60 a 180 no knob [BANANA]"];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/concept pattern.*BANANA/));
  });

  it("reports unknown controls in keys", () => {
    const c = valid();
    c.combos[0].keys = [{ control: "NOPE" as never, intent: "press" }];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/NOPE/));
  });

  it("reports unknown alternatives", () => {
    const c = valid();
    c.combos[0].keys = [{ control: "SHIFT", intent: "press", or: ["NOPE" as never] }];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/NOPE/));
  });

  it("accepts a multiple-choice question about a concept", () => {
    const c = valid();
    c.quiz.push({ id: "q2", question: "O que é um pattern?", conceptId: "pattern", answer: "Uma sequência de notas de um grupo", wrong: ["Um sample", "Um projeto"] });
    expect(validateContent(c, anchors)).toEqual([]);
  });

  it("checks the shape of multiple-choice questions", () => {
    const c = valid();
    c.quiz.push(
      { id: "q2", question: "?", conceptId: "missing-concept", answer: "a", wrong: ["b", "c"] },
      { id: "q3", question: "?", conceptId: "pattern", answer: "a", wrong: ["b"] },
      { id: "q4", question: "?", conceptId: "pattern", answer: "a", wrong: ["a", "c"] },
      { id: "q5", question: "?", comboId: "sound-edit", conceptId: "pattern", answer: "a", wrong: ["b", "c"] },
      { id: "q6", question: "?" },
    );
    const errors = validateContent(c, anchors).join("\n");
    expect(errors).toContain("quiz q2: unknown concept missing-concept");
    expect(errors).toContain("quiz q3: needs at least 2 wrong choices");
    expect(errors).toContain("quiz q4: duplicate choice a");
    expect(errors).toContain("quiz q5: needs either a comboId or a conceptId with choices");
    expect(errors).toContain("quiz q6: needs either a comboId or a conceptId with choices");
  });

  it("checks the display situations", () => {
    const c = valid();
    c.situations.push({ ...c.situations[0], screen: { icons: ["icon.missing-situation"], text: "[NOPE]" } });
    const errors = validateContent(c, anchors).join("\n");
    expect(errors).toContain("duplicate situation id: tocando");
    expect(errors).toContain("situation tocando: unknown screen item icon.missing-situation");
    expect(errors).toContain("NOPE");
  });

  it("checks the screen of a mode item", () => {
    const c = valid();
    c.modes[0].items[0].screen = { display: "S.01", icons: ["icon.rec"], text: "o visor mostra a scene" };
    expect(validateContent(c, anchors)).toEqual([]);
    c.modes[0].items[0].screen = { icons: ["icon.missing-mode"], text: "[NOPE]" };
    const errors = validateContent(c, anchors).join("\n");
    expect(errors).toContain("mode main: unknown screen item icon.missing-mode");
    expect(errors).toContain("NOPE");
  });

  it("checks the quick map of a mode", () => {
    const c = valid();
    c.modes[0].quickMap = [{ label: "X", comboId: "commit", text: "faz [MAIN]" }];
    expect(validateContent(c, anchors)).toEqual([]);
    c.modes[0].quickMap = [
      { label: "Y", comboId: "missing-quick", text: "t" },
      { label: "", comboId: "commit", text: "t" },
    ];
    const errors = validateContent(c, anchors).join("\n");
    expect(errors).toContain("missing-quick");
    expect(errors).toContain("mode main quick map: empty label");
  });

  it("reports dangling references", () => {
    const c = valid();
    c.quiz[0].comboId = "missing-combo";
    c.modes[0].items[0].comboIds = ["missing-2"];
    c.concepts[0].related = ["missing-concept"];
    c.lessons[0].steps[0].expect!.icons = ["icon.missing"];
    const errors = validateContent(c, anchors).join("\n");
    for (const id of ["missing-combo", "missing-2", "missing-concept", "icon.missing"]) expect(errors).toContain(id);
  });

  it("requires every control named in a lesson step to be highlighted by it", () => {
    const c = valid();
    c.lessons[0].steps[0].controls = [{ control: "SHIFT", intent: "hold" }];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/first-beat\/s1.*SOUND/));
  });

  it("requires steps and unique step ids in a lesson", () => {
    const c = valid();
    c.lessons[0].steps[1].id = "s1";
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/duplicate.*s1/));
    c.lessons[0].steps = [];
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/first-beat.*no steps/));
  });

  it("requires the first step to open a part when a lesson has parts", () => {
    const c = valid();
    c.lessons[0].steps[1].part = "Gravar";
    expect(validateContent(c, anchors)).toContainEqual(expect.stringMatching(/first-beat: parts must start at the first step/));
    c.lessons[0].steps[0].part = "Ligar";
    expect(validateContent(c, anchors)).toEqual([]);
  });
});
