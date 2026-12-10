import concepts from "../../content/concepts.json";
import controls from "../../content/controls.json";
import modes from "../../content/modes.json";
import quiz from "../../content/quiz.json";
import scenarios from "../../content/scenarios.json";
import screen from "../../content/screen.json";
import situations from "../../content/situations.json";
import system from "../../content/system.json";
import type { Combo, Content, Lesson } from "./schema";

const comboFiles = import.meta.glob<Combo[]>("../../content/combos/*.json", { eager: true, import: "default" });
const lessonFiles = import.meta.glob<Lesson>("../../content/lessons/*.json", { eager: true, import: "default" });

export const content = {
  controls,
  combos: Object.values(comboFiles).flat(),
  modes,
  concepts,
  screen,
  system,
  lessons: Object.values(lessonFiles).sort((a, b) => a.order - b.order),
  scenarios,
  quiz,
  situations,
} as unknown as Content;
