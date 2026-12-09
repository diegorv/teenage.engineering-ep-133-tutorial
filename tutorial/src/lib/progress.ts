export interface Progress {
  version: 1;
  completedLessons: string[];
  lessonStep: Record<string, number>;
  last?: { view: string; lessonId?: string };
}

const KEY = "ep133-tutorial";

type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

export function emptyProgress(): Progress {
  return { version: 1, completedLessons: [], lessonStep: {} };
}

export function loadProgress(storage: Storage): Progress {
  try {
    const p = JSON.parse(storage.getItem(KEY) ?? "null");
    if (p?.version !== 1 || !Array.isArray(p.completedLessons) || typeof p.lessonStep !== "object") return emptyProgress();
    return p;
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(storage: Storage, p: Progress): void {
  storage.setItem(KEY, JSON.stringify(p));
}

export function completeLesson(p: Progress, id: string): Progress {
  return p.completedLessons.includes(id) ? p : { ...p, completedLessons: [...p.completedLessons, id] };
}

export function setStep(p: Progress, lessonId: string, step: number): Progress {
  return { ...p, lessonStep: { ...p.lessonStep, [lessonId]: step } };
}

export function setLast(p: Progress, last: Progress["last"]): Progress {
  return { ...p, last };
}
