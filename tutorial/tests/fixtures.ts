import type { Combo, Control } from "../src/content/schema";

export const controls: Control[] = [
  { id: "SHIFT", label: "SHIFT", aliases: ["(SHIFT)"], kind: "button", name: "Shift", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "SOUND", label: "SOUND", secondaryLabel: "EDIT", aliases: [], kind: "button", name: "Som", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "ERASE", label: "ERASE", secondaryLabel: "SYSTEM", aliases: [], kind: "button", name: "Apagar", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "GROUP_A", label: "A", aliases: ["GROUPA", "group A"], kind: "group", name: "Grupo A", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "GROUP_B", label: "B", aliases: ["GROUPB"], kind: "group", name: "Grupo B", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "PAD_7", label: "7", aliases: [], kind: "pad", name: "Pad 7", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "PAD_DOT", label: ".", aliases: [], kind: "pad", name: "Pad .", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "PAD_ENTER", label: "ENTER", aliases: [], kind: "pad", name: "Pad ENTER", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "KNOB_X", label: "X", aliases: ["KNOBX"], kind: "knob", name: "Knob X", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "MINUS", label: "−", aliases: ["MINUS"], kind: "button", name: "Menos", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "PLUS", label: "+", aliases: ["PLUS"], kind: "button", name: "Mais", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
  { id: "MAIN", label: "MAIN", secondaryLabel: "COMMIT", aliases: [], kind: "button", name: "Main", summary: "", functions: [], sources: [{ page: "modes", anchor: "8.3-main" }], provenance: "guide" },
];

const base: Pick<Combo, "sources" | "provenance" | "context" | "inventoryIds"> = {
  sources: [{ page: "modes", anchor: "8.3-main" }],
  provenance: "guide",
  context: "",
  inventoryIds: [],
};

export const combos: Combo[] = [
  { ...base, id: "sound-edit", category: "som", action: "entra no SOUND EDIT", keys: [{ control: "SHIFT", intent: "hold" }, { control: "SOUND", intent: "press" }] },
  { ...base, id: "erase-sound", category: "apagar-desfazer", action: "apaga o som do pad", keys: [{ control: "ERASE", intent: "hold" }, { control: "PAD_ANY", intent: "press" }] },
  { ...base, id: "new-pattern", category: "pattern", action: "cria um pattern novo", keys: [{ control: "SHIFT", intent: "hold" }, { control: "GROUP_A", intent: "press" }] },
  { ...base, id: "project", category: "projeto", action: "troca de projeto", keys: [{ control: "MAIN", intent: "hold" }, { control: "PAD_DIGIT", intent: "press" }] },
  { ...base, id: "commit", category: "cena", action: "Commit da cena", keys: [{ control: "MAIN", intent: "double" }] },
  { ...base, id: "gain", category: "sample", action: "ajusta o ganho de entrada", keys: [{ control: "KNOB_X", intent: "turn" }] },
];
