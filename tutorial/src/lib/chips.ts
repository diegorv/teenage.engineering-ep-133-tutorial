import type { KeyRef } from "../content/schema";

export type Segment = { kind: "text"; text: string } | { kind: "control"; id: KeyRef; raw: string };

const TOKEN = /\[([^\[\]]+)\]/g;

/** Splits "aperte [SHIFT] e [SOUND]" into text and control segments. Unknown tokens stay as text. */
export function parseRich(text: string, resolve: (token: string) => KeyRef | null): { segments: Segment[]; unknown: string[] } {
  const segments: Segment[] = [];
  const unknown: string[] = [];
  const pushText = (t: string) => {
    if (!t) return;
    const last = segments[segments.length - 1];
    if (last?.kind === "text") last.text += t;
    else segments.push({ kind: "text", text: t });
  };
  let pos = 0;
  for (const m of text.matchAll(TOKEN)) {
    pushText(text.slice(pos, m.index));
    const id = resolve(m[1]);
    if (id) segments.push({ kind: "control", id, raw: m[1] });
    else {
      unknown.push(m[1]);
      pushText(m[0]);
    }
    pos = m.index + m[0].length;
  }
  pushText(text.slice(pos));
  return { segments, unknown };
}

export function controlsInText(text: string, resolve: (token: string) => KeyRef | null): KeyRef[] {
  const ids: KeyRef[] = [];
  for (const s of parseRich(text, resolve).segments) if (s.kind === "control" && !ids.includes(s.id)) ids.push(s.id);
  return ids;
}
