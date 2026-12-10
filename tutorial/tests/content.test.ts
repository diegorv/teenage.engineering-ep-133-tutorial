// Checks the real content against the mirrored guide and the inventory in research/inventory.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDE_PAGES, SCENARIO_GROUPS, type Content } from "../src/content/schema";
import { PANEL_IDS } from "../src/lib/panel";
import { SCREEN_LAYERS } from "../src/vendor/loosand/ep133-screen-data";
import { validateContent } from "../src/lib/validate";

const ROOT = join(__dirname, "..", "..");
const STATIC = join(ROOT, "sources/official/offline/static/guides/ep-133");
const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const CONTENT = join(__dirname, "..", "content");
const load = (name: string) => read(join(CONTENT, `${name}.json`));
/** Every JSON file in a folder; arrays are concatenated, objects merged. */
const loadDir = (dir: string) =>
  readdirSync(join(CONTENT, dir))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => read(join(CONTENT, dir, f)));

function mirrorAnchors(): Record<string, Set<string>> {
  if (!existsSync(STATIC)) throw new Error(`mirror missing at ${STATIC}; regenerate it with the scripts in sources/scraper/`);
  const out: Record<string, Set<string>> = {};
  for (const page of GUIDE_PAGES) {
    const file =
      page === "apps"
        ? join(ROOT, "sources/official/offline/apps/index.html")
        : page === "index"
          ? join(STATIC, "index.html")
          : join(STATIC, page, "index.html");
    out[page] = new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]));
  }
  return out;
}

const content: Content = {
  controls: load("controls"),
  combos: loadDir("combos").flat(),
  modes: load("modes"),
  concepts: load("concepts"),
  screen: load("screen"),
  system: load("system"),
  lessons: loadDir("lessons"),
  scenarios: load("scenarios"),
  quiz: load("quiz"),
  situations: load("situations"),
};

describe("content", () => {
  it("is consistent and every source resolves in the mirror", () => {
    expect(validateContent(content, mirrorAnchors())).toEqual([]);
  });

  it("describes every element of the panel", () => {
    const ids = new Set(content.controls.map((c) => c.id));
    expect(PANEL_IDS.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("covers every combo found in the guide", () => {
    const inventory: { id: string }[] = read(join(ROOT, "research/inventory/combos.json")).combos;
    const exceptions: Record<string, string> = Object.assign({}, ...loadDir("coverage-exceptions"));
    const covered = new Set(content.combos.flatMap((c) => c.inventoryIds));
    const missing = inventory.map((c) => c.id).filter((id) => !covered.has(id) && !exceptions[id]);
    expect(missing).toEqual([]);
    for (const [id, reason] of Object.entries(exceptions)) expect(reason, id).toMatch(/\S{10}/);
  });

  it("has all 66 screen icons", () => {
    expect(content.screen.filter((s) => s.kind === "icon")).toHaveLength(66);
  });

  it("links the panel buttons to their screen icons", () => {
    const iconsFor = (id: string) => content.screen.filter((s) => s.controls?.includes(id as never)).map((s) => s.id);
    const expected: Record<string, string> = {
      GROUP_A: "icon.group-a", GROUP_B: "icon.umbrella", GROUP_C: "icon.copy", GROUP_D: "icon.paste",
      PLAY: "icon.play", RECORD: "icon.record", ERASE: "icon.mode-system", MAIN: "icon.mode-main",
      SOUND: "icon.mode-sound", TEMPO: "icon.bpm", KEYS: "icon.keys-mode", FADER: "icon.fader",
      SAMPLE: "icon.chop", FX: "icon.fx-mode", TIMING: "icon.quantize", KNOB_X: "icon.x-level-tl",
      KNOB_Y: "icon.y-level-tl", USB: "icon.usb-midi", MIDI: "icon.midi-activity", SYNC: "icon.sync-activity",
      MIC: "icon.mic", INPUT: "icon.line-in",
    };
    for (const [control, icon] of Object.entries(expected)) expect([control, iconsFor(control)]).toContainEqual(expect.arrayContaining([icon]));
  });

  it("lights each screen icon with its own paths of the drawn screen", () => {
    const known = new Set(Object.values(SCREEN_LAYERS).flatMap((ps) => ps.map((x) => x.id)));
    const owner = new Map<string, string>();
    for (const s of content.screen.filter((i) => i.kind === "icon")) {
      expect([s.id, (s.paths ?? []).length > 0]).toEqual([s.id, true]);
      for (const id of s.paths ?? []) {
        expect([s.id, id, known.has(id)]).toEqual([s.id, id, true]);
        expect([id, owner.get(id) ?? s.id]).toEqual([id, s.id]);
        owner.set(id, s.id);
      }
    }
  });

  it("gives every screen icon a crop of the guide's icon map", () => {
    for (const s of content.screen.filter((i) => i.kind === "icon")) {
      const [x, y, w, h] = s.art ?? [-1, -1, 0, 0];
      expect([s.id, x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 866 && y + h <= 1033]).toEqual([s.id, true]);
    }
  });

  it("has the beginner lessons", () => {
    const ids = content.lessons.map((l) => l.id);
    for (const id of ["conhecer-o-painel", "primeiro-beat", "baixo-e-melodia", "samplear", "chop", "gravar-editar-pattern", "cenas", "efeitos", "resample", "salvar-backup"]) {
      expect(ids).toContain(id);
    }
  });

  it("starts with the panel tour and numbers the lessons 1 to N", () => {
    const lessons = [...content.lessons].sort((a, b) => a.order - b.order);
    expect(lessons[0].id).toBe("conhecer-o-painel");
    expect(lessons.map((l) => l.order)).toEqual(lessons.map((_, i) => i + 1));
  });

  it("has the display situations of the Visor tab", () => {
    const ids = content.situations.map((s) => s.id);
    for (const id of ["parado", "tocando", "gravacao-armada", "gravando", "sound", "sound-edit", "tempo", "keys", "sampleando", "fx"]) expect(ids).toContain(id);
  });

  it("has the basic scenario cards", () => {
    const ids = content.scenarios.map((s) => s.id);
    for (const id of ["comecar-do-zero", "desfazer-erro", "trocar-projeto", "apagar-projeto", "criar-scene", "apagar-scene", "regravar", "backup-projeto", "sons-de-fabrica", "atualizar-sistema", "pads-sensiveis", "metronomo-tocando", "erro-no-visor", "knob-pulando"])
      expect(ids).toContain(id);
    for (const g of SCENARIO_GROUPS) expect([g, content.scenarios.filter((s) => s.group === g).length >= 3]).toEqual([g, true]);
  });

  it("has a practice quiz", () => {
    expect(content.quiz.length).toBeGreaterThanOrEqual(30);
  });

  it("only uses guide pages that exist in the mirror", () => {
    // apps is mirrored at /apps, outside the guide folder
    expect(readdirSync(STATIC).filter((f) => f !== "index.html").length + 2).toBe(GUIDE_PAGES.length);
  });
});
