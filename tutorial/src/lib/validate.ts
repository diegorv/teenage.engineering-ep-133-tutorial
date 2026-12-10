import { PANEL_IDS } from "./panel";
import { GUIDE_PAGES, PROVENANCES, SCENARIO_GROUPS, SCREEN_FAMILIES, type Content, type KeyStep, type SourceRef, type Traceable } from "../content/schema";
import { controlsInText } from "./chips";
import { createRegistry, isWildcard } from "./registry";

/** Returns human-readable problems; an empty list means the content is consistent. */
export function validateContent(c: Content, anchors: Record<string, Set<string>>): string[] {
  const errors: string[] = [];
  let reg: ReturnType<typeof createRegistry>;
  try {
    reg = createRegistry(c.controls);
  } catch (e) {
    return [String(e)];
  }
  const resolve = reg.resolve;

  const unique = (what: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) errors.push(`duplicate ${what} id: ${id}`);
      seen.add(id);
    }
  };
  const sources = (where: string, refs: SourceRef[]) => {
    for (const r of refs) {
      if (!(GUIDE_PAGES as readonly string[]).includes(r.page)) errors.push(`${where}: unknown page ${r.page}`);
      else if (r.anchor === null) {
        if (!r.note) errors.push(`${where}: ${r.page} source without anchor needs a note`);
      } else if (!anchors[r.page]?.has(r.anchor)) errors.push(`${where}: anchor ${r.page}#${r.anchor} not found`);
    }
  };
  const traceable = (where: string, t: Traceable) => {
    if (!(PROVENANCES as readonly string[]).includes(t.provenance)) errors.push(`${where}: unknown provenance ${t.provenance}`);
    if (!t.sources.length && (t.provenance === "guide" || t.provenance === "guide-image")) errors.push(`${where}: no source`);
    sources(where, t.sources);
  };
  const rich = (where: string, ...texts: (string | undefined)[]) => {
    for (const text of texts) {
      if (!text) continue;
      for (const m of text.matchAll(/\[([^\[\]]+)\]/g)) if (!resolve(m[1])) errors.push(`${where}: unknown control token [${m[1]}]`);
    }
  };
  const keys = (where: string, ks: KeyStep[]) => {
    for (const k of ks)
      for (const r of [k.control, ...(k.or ?? [])]) if (!isWildcard(r) && !reg.get(r)) errors.push(`${where}: unknown control ${r}`);
  };

  const comboIds = new Set(c.combos.map((x) => x.id));
  const conceptIds = new Set(c.concepts.map((x) => x.id));
  const screenIds = new Set(c.screen.map((x) => x.id));
  const combo = (where: string, id: string) => {
    if (!comboIds.has(id)) errors.push(`${where}: unknown combo ${id}`);
  };

  unique("control", c.controls.map((x) => x.id));
  for (const x of c.controls) {
    const w = `control ${x.id}`;
    traceable(w, x);
    rich(w, x.summary);
    for (const f of x.functions) {
      rich(w, f.context, f.action);
      if (f.comboId) combo(w, f.comboId);
    }
  }

  unique("combo", c.combos.map((x) => x.id));
  for (const x of c.combos) {
    const w = `combo ${x.id}`;
    traceable(w, x);
    keys(w, x.keys);
    rich(w, x.action, x.context);
  }

  unique("mode", c.modes.map((x) => x.id));
  for (const x of c.modes) {
    const w = `mode ${x.id}`;
    traceable(w, x);
    keys(w, x.enter);
    rich(w, x.summary);
    for (const it of x.items) {
      rich(w, it.title, it.text, it.screen?.text);
      it.comboIds.forEach((id) => combo(w, id));
      for (const icon of it.screen?.icons ?? []) if (!screenIds.has(icon)) errors.push(`${w}: unknown screen item ${icon}`);
    }
    for (const r of x.quickMap ?? []) {
      if (!r.label) errors.push(`${w} quick map: empty label`);
      combo(`${w} quick map`, r.comboId);
      rich(`${w} quick map`, r.text);
    }
  }

  unique("concept", c.concepts.map((x) => x.id));
  for (const x of c.concepts) {
    const w = `concept ${x.id}`;
    traceable(w, x);
    rich(w, x.summary, x.body, ...x.numbers);
    for (const id of x.related) if (!conceptIds.has(id)) errors.push(`${w}: unknown related concept ${id}`);
  }

  unique("screen", c.screen.map((x) => x.id));
  for (const x of c.screen) {
    const w = `screen ${x.id}`;
    traceable(w, x);
    rich(w, x.meaning, x.when);
    for (const id of x.controls ?? []) if (!PANEL_IDS.includes(id)) errors.push(`${w}: unknown control ${id}`);
    if (x.kind !== "icon") {
      if (x.family) errors.push(`${w}: only icons have a family`);
    } else if (!x.family) errors.push(`${w}: icon needs a family`);
    else if (!SCREEN_FAMILIES.includes(x.family)) errors.push(`${w}: unknown family ${x.family}`);
  }

  unique("setting", c.system.settings.map((x) => x.code));
  for (const x of c.system.settings) {
    traceable(`setting ${x.code}`, x);
    rich(`setting ${x.code}`, x.meaning);
  }
  unique("effect", c.system.effects.map((x) => x.id));
  for (const x of c.system.effects) {
    traceable(`effect ${x.id}`, x);
    rich(`effect ${x.id}`, x.summary, x.x, x.y);
  }
  unique("topic", c.system.topics.map((x) => x.id));
  for (const x of c.system.topics) {
    const w = `topic ${x.id}`;
    traceable(w, x);
    rich(w, x.body);
    x.comboIds.forEach((id) => combo(w, id));
  }

  unique("lesson", c.lessons.map((x) => x.id));
  for (const l of c.lessons) {
    sources(`lesson ${l.id}`, l.sources);
    rich(`lesson ${l.id}`, l.goal, ...l.prerequisites);
    if (!l.steps.length) errors.push(`lesson ${l.id}: no steps`);
    unique(`lesson ${l.id} step`, l.steps.map((s) => s.id));
    if (l.steps.some((s) => s.part) && !l.steps[0]?.part) errors.push(`lesson ${l.id}: parts must start at the first step`);
    for (const s of l.steps) {
      const w = `lesson ${l.id}/${s.id}`;
      traceable(w, s);
      keys(w, s.controls);
      rich(w, s.text, s.tip, s.warning, s.expect?.text);
      const lit = new Set(s.controls.flatMap((k) => [k.control, ...(k.or ?? [])]));
      for (const id of controlsInText(s.text, resolve)) if (!lit.has(id)) errors.push(`${w}: ${id} is named but not highlighted`);
      for (const icon of s.expect?.icons ?? []) if (!screenIds.has(icon)) errors.push(`${w}: unknown screen item ${icon}`);
    }
  }

  unique("scenario", c.scenarios.map((x) => x.id));
  for (const x of c.scenarios) {
    const w = `scenario ${x.id}`;
    traceable(w, x);
    if (!(SCENARIO_GROUPS as readonly string[]).includes(x.group)) errors.push(`${w}: unknown group ${x.group}`);
    rich(w, x.title, x.summary, x.warning);
    x.comboIds.forEach((id) => combo(w, id));
    if (!x.steps.length) errors.push(`${w}: no steps`);
    x.steps.forEach((s, i) => {
      const ws = `${w}/step ${i + 1}`;
      keys(ws, s.controls);
      rich(ws, s.text, s.expect?.text);
      for (const icon of s.expect?.icons ?? []) if (!screenIds.has(icon)) errors.push(`${ws}: unknown screen item ${icon}`);
      const lit = new Set(s.controls.flatMap((k) => [k.control, ...(k.or ?? [])]));
      for (const id of controlsInText(s.text, resolve)) if (!lit.has(id)) errors.push(`${ws}: ${id} is named but not highlighted`);
    });
  }

  unique("situation", c.situations.map((x) => x.id));
  for (const x of c.situations) {
    const w = `situation ${x.id}`;
    traceable(w, x);
    rich(w, x.title, x.screen.text);
    for (const icon of x.screen.icons ?? []) if (!screenIds.has(icon)) errors.push(`${w}: unknown screen item ${icon}`);
  }

  unique("quiz", c.quiz.map((x) => x.id));
  for (const q of c.quiz) {
    const w = `quiz ${q.id}`;
    const choice = q.conceptId !== undefined || q.answer !== undefined || q.wrong !== undefined;
    if (q.comboId !== undefined && !choice) combo(w, q.comboId);
    else if (q.comboId === undefined && q.conceptId !== undefined && q.answer !== undefined && q.wrong !== undefined) {
      if (!conceptIds.has(q.conceptId)) errors.push(`${w}: unknown concept ${q.conceptId}`);
      if (q.wrong.length < 2) errors.push(`${w}: needs at least 2 wrong choices`);
      const all = [q.answer, ...q.wrong];
      for (const x of new Set(all.filter((x, i) => all.indexOf(x) !== i))) errors.push(`${w}: duplicate choice ${x}`);
      rich(w, ...all);
    } else errors.push(`${w}: needs either a comboId or a conceptId with choices`);
    rich(w, q.question, q.explanation);
  }

  return errors;
}
