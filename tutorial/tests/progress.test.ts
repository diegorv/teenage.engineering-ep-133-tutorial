import { describe, expect, it } from "vitest";
import { completeLesson, emptyProgress, loadProgress, saveProgress, setLast, setStep } from "../src/lib/progress";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

describe("progress", () => {
  it("starts empty when nothing is stored", () => {
    expect(loadProgress(memoryStorage())).toEqual(emptyProgress());
  });

  it("survives corrupt or foreign data", () => {
    expect(loadProgress(memoryStorage({ "ep133-tutorial": "{nope" }))).toEqual(emptyProgress());
    expect(loadProgress(memoryStorage({ "ep133-tutorial": '{"version":99}' }))).toEqual(emptyProgress());
    expect(loadProgress(memoryStorage({ "ep133-tutorial": "null" }))).toEqual(emptyProgress());
  });

  it("round-trips through storage", () => {
    const s = memoryStorage();
    let p = emptyProgress();
    p = completeLesson(p, "first-beat");
    p = completeLesson(p, "first-beat");
    p = setStep(p, "sampling", 3);
    p = setLast(p, { view: "licoes", lessonId: "sampling" });
    saveProgress(s, p);
    expect(loadProgress(s)).toEqual({
      version: 1,
      completedLessons: ["first-beat"],
      lessonStep: { sampling: 3 },
      last: { view: "licoes", lessonId: "sampling" },
    });
  });

  it("does not mutate the input", () => {
    const p = emptyProgress();
    completeLesson(p, "x");
    setStep(p, "x", 1);
    expect(p).toEqual(emptyProgress());
  });
});
