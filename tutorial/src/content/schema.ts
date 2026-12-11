// Content types, after src/i18n/localize.ts has joined the structure in content/*.json with the text of a
// locale in locales/<code>.json. Control names stay as printed on the device. "Rich" strings may contain control
// tokens in square brackets, e.g. "segure [SHIFT] e aperte [SOUND]" (see lib/chips.ts).

import type { HardwareControlId } from "../vendor/loosand/tutorial-types";

export const GUIDE_PAGES = [
  "index",
  "apps",
  "buttons-and-combos",
  "credits",
  "effects",
  "erase-drive",
  "functions",
  "get-started",
  "guide-conventions",
  "hardware-overview",
  "how-to",
  "modes",
  "play-and-record",
  "power-on",
  "screen",
  "software-licenses",
  "supreme",
  "system",
  "tech-specs",
  "warnings-warranty-fcc",
  "whats-new",
  "workflow",
] as const;
export type GuidePage = (typeof GUIDE_PAGES)[number];

/** A section of the official guide. `anchor` is an element id in the mirrored page; null when the section has none. */
export interface SourceRef {
  page: GuidePage;
  anchor: string | null;
  note?: string;
}

/**
 * guide: stated in the guide text.
 * guide-image: only visible in a guide illustration (printed labels, icon map).
 * cheatsheet: only in the community cheat sheet by Joey Harrington (CC BY 4.0), not confirmed by the guide.
 * inferred: deduced by us, not stated anywhere.
 * app: seen in a Teenage Engineering web app mirrored in sources/official/offline/apps (EP Sample Tool, update utility), not in the guide.
 */
export const PROVENANCES = ["guide", "guide-image", "cheatsheet", "inferred", "app"] as const;
export type Provenance = (typeof PROVENANCES)[number];

export interface Traceable {
  sources: SourceRef[];
  provenance: Provenance;
  /** Shown when the guide contradicts itself: what the other passage says. */
  conflictNote?: string;
}

/** Physical elements that exist on the drawn panel. */
export type PanelId = HardwareControlId | "POWER" | "SPEAKER" | "MIC" | "SCREEN";
/** Placeholders used in combos: any pad, any number pad 0-9, any group button. */
export type Wildcard = "PAD_ANY" | "PAD_DIGIT" | "GROUP_ANY";
export type KeyRef = PanelId | Wildcard;

export type Intent = "press" | "hold" | "turn" | "slide" | "double" | "power-on" | "plug" | "release" | "locate";

export interface KeyStep {
  control: KeyRef;
  intent: Intent;
  /** Alternatives accepted at this position, e.g. MINUS or PLUS. Keys are otherwise a sequence. */
  or?: KeyRef[];
  /** Pressed together with the previous key rather than after it. Not needed after a held key, which is implied. */
  together?: boolean;
}

export type ControlKind = "button" | "pad" | "group" | "knob" | "fader" | "connector" | "screen" | "other";

export interface ControlFunction {
  /** When it applies, e.g. "sozinho", "com [SHIFT]", "no modo SOUND". */
  context: string;
  action: string;
  comboId?: string;
  /** Overrides the control's provenance for this one function. */
  provenance?: Provenance;
}

export interface Control extends Traceable {
  id: PanelId;
  label: string;
  secondaryLabel?: string;
  aliases: string[];
  kind: ControlKind;
  name: string;
  summary: string;
  functions: ControlFunction[];
}

export const COMBO_CATEGORIES = [
  "basico",
  "projeto",
  "som",
  "sample",
  "chop",
  "sequencer",
  "gravacao",
  "pattern",
  "cena",
  "song",
  "fx",
  "fader",
  "keys",
  "tempo",
  "apagar-desfazer",
  "sistema",
  "midi-sync",
] as const;
export type ComboCategory = (typeof COMBO_CATEGORIES)[number];

export interface Combo extends Traceable {
  id: string;
  keys: KeyStep[];
  context: string;
  action: string;
  category: ComboCategory;
  os?: string;
  /** Ids in research/inventory/combos.json that this entry covers. */
  inventoryIds: string[];
}

export interface ModeItem {
  title: string;
  text: string;
  comboIds: string[];
  /** What the guide's drawing for this action shows on the display. */
  screen?: ExpectedScreen;
}

/** One row of a mode's quick map: what a control does there, backed by a combo. */
export interface QuickMapRow {
  /** The control column, e.g. "X", "− e +", "KEYS + X". */
  label: string;
  comboId: string;
  text: string;
}

export interface Mode extends Traceable {
  id: string;
  name: string;
  enter: KeyStep[];
  summary: string;
  items: ModeItem[];
  quickMap?: QuickMapRow[];
}

export interface Concept extends Traceable {
  id: string;
  /** The term in the reader's language, shown in parentheses after termEn when it differs. */
  term: string;
  /** The English term, shown as the concept title. */
  termEn: string;
  summary: string;
  body: string;
  numbers: string[];
  related: string[];
}

/** How the Visor tab groups the icons; a reading aid, not something the guide defines. */
export const SCREEN_FAMILIES = ["modos", "grupos", "sequenciador", "som", "niveis", "efeitos", "conexoes"] as const;

export interface ScreenItem extends Traceable {
  id: string;
  kind: "icon" | "readout" | "message";
  /** Icons only: the family the Visor tab lists it under. */
  family?: (typeof SCREEN_FAMILIES)[number];
  /** As shown on the device (icon caption or display text). */
  name: string;
  meaning: string;
  when: string;
  /** Icons only: ids of the drawn screen's paths (ep133-screen-data.ts) that make up this icon. */
  paths?: string[];
  /** Icons only: crop [x, y, width, height] of the guide's icon map (src/assets/icon-map.svg, 866×1033). */
  art?: [number, number, number, number];
  /** Panel controls this item belongs to; clicking one in the Visor tab selects the item. */
  controls?: PanelId[];
}

export interface SystemSetting extends Traceable {
  code: string;
  group: string;
  value: string;
  meaning: string;
  isDefault: boolean;
}

export interface Effect extends Traceable {
  id: string;
  name: string;
  display?: string;
  summary: string;
  x: string;
  y: string;
}

export interface SystemTopic extends Traceable {
  id: string;
  title: string;
  body: string;
  comboIds: string[];
}

export interface SystemContent {
  settings: SystemSetting[];
  effects: Effect[];
  topics: SystemTopic[];
}

export interface ExpectedScreen {
  /** Text on the segment display, exactly as the device shows it. */
  display?: string;
  /** ScreenItem ids that should be lit. */
  icons?: string[];
  text: string;
}

export interface LessonStep extends Traceable {
  id: string;
  text: string;
  controls: KeyStep[];
  expect?: ExpectedScreen;
  tip?: string;
  warning?: string;
  /** Title of the part of the lesson that starts at this step. */
  part?: string;
}

export interface Lesson {
  id: string;
  /** Position in the lesson list. */
  order: number;
  title: string;
  level: 1 | 2 | 3;
  goal: string;
  minutes: number;
  prerequisites: string[];
  steps: LessonStep[];
  sources: SourceRef[];
}

/** Either answered on the panel (comboId) or a multiple-choice question about a concept (conceptId, answer, wrong). */
export interface QuizItem {
  id: string;
  question: string;
  comboId?: string;
  conceptId?: string;
  answer?: string;
  /** Hand-written wrong choices, shown shuffled with the answer. */
  wrong?: string[];
  explanation?: string;
}

export const SCENARIO_GROUPS = ["projetos", "gravar", "som", "efeitos", "conexoes", "scenes", "desfazer", "ajustes", "computador"] as const;

/** A short how-to card for an everyday situation ("como começo do zero?"), shown beside the lessons. */
export interface Scenario extends Traceable {
  id: string;
  group: (typeof SCENARIO_GROUPS)[number];
  /** The situation, phrased as the beginner would ask it. */
  title: string;
  summary: string;
  steps: { text: string; controls: KeyStep[]; expect?: ExpectedScreen }[];
  warning?: string;
  comboIds: string[];
}

/** A typical moment ("tocando", "gravação armada") and what the display shows then. */
export interface Situation extends Traceable {
  id: string;
  title: string;
  screen: ExpectedScreen;
}

export interface Content {
  controls: Control[];
  combos: Combo[];
  modes: Mode[];
  concepts: Concept[];
  screen: ScreenItem[];
  system: SystemContent;
  lessons: Lesson[];
  scenarios: Scenario[];
  quiz: QuizItem[];
  situations: Situation[];
}
