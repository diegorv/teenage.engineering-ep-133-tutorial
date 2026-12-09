import type { Control, KeyRef, KeyStep, PanelId, Wildcard } from "../content/schema";

const PADS: PanelId[] = ["PAD_7", "PAD_8", "PAD_9", "PAD_4", "PAD_5", "PAD_6", "PAD_1", "PAD_2", "PAD_3", "PAD_DOT", "PAD_0", "PAD_ENTER"];
const DIGIT_PADS = PADS.filter((p) => p !== "PAD_DOT" && p !== "PAD_ENTER");
const GROUPS: PanelId[] = ["GROUP_A", "GROUP_B", "GROUP_C", "GROUP_D"];

const WILDCARDS: Record<Wildcard, PanelId[]> = { PAD_ANY: PADS, PAD_DIGIT: DIGIT_PADS, GROUP_ANY: GROUPS };

const WILDCARD_ALIASES: Record<string, Wildcard> = {
  PAD: "PAD_ANY",
  PADANY: "PAD_ANY",
  PADS: "PAD_ANY",
  "09": "PAD_DIGIT",
  PADDIGIT: "PAD_DIGIT",
  GROUP: "GROUP_ANY",
  GROUPANY: "GROUP_ANY",
};

const SYMBOLS: Record<string, string> = { "-": "MINUS", "−": "MINUS", "–": "MINUS", "+": "PLUS", ".": "PAD_DOT" };

/** Uppercase, without parentheses, spaces, underscores or hyphens; bare symbols map to their names. */
function normalize(token: string): string {
  const t = token.trim().replace(/^\((.*)\)$/, "$1").trim();
  return (SYMBOLS[t] ?? t).toUpperCase().replace(/[\s_-]+/g, "");
}

export interface Registry {
  resolve(token: string): KeyRef | null;
  get(id: string): Control | undefined;
  expand(ref: KeyRef): PanelId[];
  /** Every panel control accepted at a key step, alternatives included. */
  expandStep(step: KeyStep): PanelId[];
  all: Control[];
}

export function isWildcard(ref: string): ref is Wildcard {
  return ref in WILDCARDS;
}

export function createRegistry(controls: Control[]): Registry {
  const byId = new Map<string, Control>(controls.map((c) => [c.id, c]));
  const index = new Map<string, KeyRef>();
  const add = (key: string, id: KeyRef) => {
    const k = normalize(key);
    if (!k) return;
    const prev = index.get(k);
    if (prev && prev !== id) throw new Error(`alias "${key}" claimed by ${prev} and ${id}`);
    index.set(k, id);
  };
  for (const c of controls) {
    for (const key of [c.id, c.label, ...c.aliases]) add(key, c.id);
  }
  // A secondary (SHIFT-layer) label may repeat another control's printed name, e.g. FX/OUTPUT.
  for (const c of controls) {
    if (c.secondaryLabel && !index.has(normalize(c.secondaryLabel))) add(c.secondaryLabel, c.id);
  }
  const expand = (ref: KeyRef): PanelId[] => (isWildcard(ref) ? WILDCARDS[ref] : [ref]);
  return {
    all: controls,
    get: (id) => byId.get(id),
    resolve(token) {
      const k = normalize(token);
      if (!k) return null;
      return index.get(k) ?? WILDCARD_ALIASES[k] ?? null;
    },
    expand,
    expandStep: (step) => [...new Set([step.control, ...(step.or ?? [])].flatMap(expand))],
  };
}
