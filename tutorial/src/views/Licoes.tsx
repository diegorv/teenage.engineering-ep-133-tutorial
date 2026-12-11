import { useEffect, useMemo, useState } from "react";
import type { Lesson, PanelId } from "../content/schema";
import { format, plural } from "../i18n/messages";
import { highlightsFor } from "../lib/highlight";
import { clickStep, lessonParts, type StepClick } from "../lib/lesson";
import { completeLesson, setStep, type Progress } from "../lib/progress";
import { Card, Chip, Msg, Rich, Trace } from "../ui/bits";
import { useApp } from "../ui/context";
import { Cenarios } from "./Cenarios";
import type { ControlHighlight } from "../vendor/loosand/tutorial-types";

interface Props {
  lessonId?: string;
  progress: Progress;
  setProgress: (fn: (p: Progress) => Progress) => void;
}

export function Licoes({ lessonId, progress, setProgress }: Props) {
  const { content, ui, locale } = useApp();
  const lesson = content.lessons.find((l) => l.id === lessonId);
  if (lesson) return <LessonView key={lesson.id} lesson={lesson} progress={progress} setProgress={setProgress} />;

  return (
    <div className="space-y-3">
      <Card>
        <h2 className="text-xl font-semibold">{ui.lessons.title}</h2>
        <p className="mt-1 text-sm text-te-ink/70">{ui.lessons.intro}</p>
      </Card>
      <ol className="space-y-2">
        {content.lessons.map((l) => {
          const done = progress.completedLessons.includes(l.id);
          const at = progress.lessonStep[l.id];
          return (
            <li key={l.id}>
              <a href={`#/licoes/${l.id}`} className="block rounded-lg border border-te-ink/10 bg-white p-4 hover:border-te-orange">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">
                    {l.order}. {l.title}
                  </h3>
                  <span className={`shrink-0 rounded px-2 py-0.5 text-xs ${done ? "bg-good text-white" : "bg-te-ink/10"}`}>
                    {done
                      ? ui.lessons.done
                      : at !== undefined
                        ? format(ui.lessons.atStep, { n: at + 1, total: l.steps.length })
                        : plural(ui.lessons.steps, l.steps.length, locale)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-te-ink/70">
                  <Rich text={l.goal} />
                </p>
                <p className="mt-1 text-xs text-te-ink/50">
                  {format(ui.lessons.meta, { level: l.level, minutes: l.minutes })}
                </p>
              </a>
            </li>
          );
        })}
      </ol>
      <Cenarios />
    </div>
  );
}

function LessonView({ lesson, progress, setProgress }: { lesson: Lesson } & Omit<Props, "lessonId">) {
  const { content, ui, reg, setPanel, setPanelClick } = useApp();
  const saved = progress.lessonStep[lesson.id] ?? 0;
  const [index, setIndex] = useState(Math.min(saved, lesson.steps.length - 1));
  const [click, setClick] = useState<StepClick>({ clicked: [], wrong: null, complete: false });
  const step = lesson.steps[index];
  const last = index === lesson.steps.length - 1;
  const done = progress.completedLessons.includes(lesson.id);
  const parts = useMemo(() => lessonParts(lesson.steps), [lesson.steps]);
  const partIndex = parts.findIndex((p) => index >= p.start && index < p.end);
  const part = parts[partIndex];

  const litPaths = useMemo(
    () => (step.expect?.icons ?? []).flatMap((id) => content.screen.find((s) => s.id === id)?.paths ?? []),
    [step, content.screen],
  );

  useEffect(() => {
    setProgress((p) => setStep(p, lesson.id, index));
    setClick({ clicked: [], wrong: null, complete: false });
  }, [index, lesson.id, setProgress]);

  useEffect(() => {
    const highlights: ControlHighlight[] = highlightsFor(step.controls, reg, ui.badges).map((h) =>
      click.clicked.includes(h.id as PanelId) ? { ...h, intent: "verified", label: "✓" } : h,
    );
    if (click.wrong) highlights.push({ id: click.wrong as ControlHighlight["id"], intent: "hold", label: "✗" });
    setPanel({ highlights, litPaths, segmentText: step.expect?.display ?? "" });
  }, [step, click, litPaths, reg, ui, setPanel]);

  useEffect(() => {
    // Clicking the controls of the step ticks them off; it does not check order.
    setPanelClick((id) => setClick((c) => clickStep(c.clicked, id as PanelId, step.controls, reg)));
    return () => setPanelClick(null);
  }, [step, reg, setPanelClick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, lesson.steps.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [lesson.steps.length]);

  const finish = () => setProgress((p) => completeLesson(p, lesson.id));
  const stepList = <StepList lesson={lesson} index={index} setIndex={setIndex} />;
  const next = content.lessons.find((l) => l.order > lesson.order);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_260px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <a href="#/licoes" className="text-sm text-te-ink/60 hover:text-te-orange">
              {ui.lessons.back}
            </a>
            <h2 className="text-2xl font-semibold">{lesson.title}</h2>
            <p className="text-sm text-te-ink/70">
              <Rich text={lesson.goal} />
            </p>
          </div>
          {done && <span className="rounded bg-good px-2 py-0.5 text-xs text-white">{ui.lessons.done}</span>}
        </div>

        {index === 0 && lesson.prerequisites.length > 0 && (
          <Card className="bg-paper">
            <h3 className="text-sm font-semibold">{ui.lessons.before}</h3>
            <ul className="mt-1 list-disc pl-5 text-sm">
              {lesson.prerequisites.map((p, i) => (
                <li key={i}>
                  <Rich text={p} />
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="border-te-orange/50" data-testid="step">
          <p className="text-xs uppercase tracking-wider text-te-ink/50">
            {part && <>{format(ui.lessons.part, { n: partIndex + 1, total: parts.length, title: part.title })} · </>}
            {format(ui.lessons.step, { n: index + 1, total: lesson.steps.length })}
          </p>
          <p className="mt-2 text-lg leading-relaxed">
            <Rich text={step.text} />
          </p>

          {step.warning && (
            <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-900">
              ⚠ <Rich text={step.warning} />
            </p>
          )}

          {step.expect && (
            <div className="mt-4 rounded-md bg-te-ink p-3 text-sm text-white">
              <p className="text-xs uppercase tracking-wider text-white/50">{ui.lessons.expect}</p>
              {step.expect.display && (
                <p className="my-2 font-[TenSegTeen] text-4xl tracking-wider text-white" aria-label={format(ui.common.displayAria, { text: step.expect.display })}>
                  {step.expect.display}
                </p>
              )}
              <p>
                <Rich text={step.expect.text} />
              </p>
              {(step.expect.icons ?? []).length > 0 && (
                <p className="mt-2 text-xs text-white/70">
                  {format(ui.common.litIcons, {
                    icons: step.expect.icons!.map((id) => content.screen.find((s) => s.id === id)?.name ?? id).join(", "),
                  })}
                </p>
              )}
            </div>
          )}

          {step.tip && (
            <p className="mt-3 rounded-md bg-sky-50 p-3 text-sm text-sky-950">
              💡 <Rich text={step.tip} />
            </p>
          )}

          {step.controls.length > 0 && (
            <p className="mt-3 text-xs text-te-ink/60">
              {ui.lessons.practice}
            </p>
          )}
          <p className="mt-1 min-h-5 text-sm" aria-live="polite">
            {click.complete && <span className="font-semibold text-good">{ui.lessons.right}</span>}
            {click.wrong && (
              <span className="text-red-700">
                <Msg
                  text={step.controls.length > 0 ? ui.lessons.wrongLit : ui.lessons.wrongNoPanel}
                  vars={{ control: <Chip control={click.wrong} /> }}
                />
              </span>
            )}
          </p>

          <Trace key={step.id} item={step} className="mt-3" />

          {part && !last && index === part.end - 1 && (
            <p className="mt-3 rounded-md bg-paper p-3 text-sm">
              {format(ui.lessons.partEnd, { title: part.title, next: parts[partIndex + 1].title })}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
              className="rounded-md border border-te-ink/20 px-4 py-2 text-sm disabled:opacity-40"
            >
              {ui.lessons.prev}
            </button>
            {!last ? (
              <button
                type="button"
                data-testid="next-step"
                onClick={() => setIndex(index + 1)}
                className="rounded-md bg-te-orange px-4 py-2 text-sm font-semibold text-white"
              >
                {ui.lessons.next}
              </button>
            ) : done ? (
              next ? (
                <a href={`#/licoes/${next.id}`} className="rounded-md bg-te-ink px-4 py-2 text-sm font-semibold text-white">
                  {format(ui.lessons.nextLesson, { title: next.title })}
                </a>
              ) : (
                <a href="#/treino" className="rounded-md bg-te-ink px-4 py-2 text-sm font-semibold text-white">
                  {ui.lessons.toPractice}
                </a>
              )
            ) : (
              <button type="button" onClick={finish} className="rounded-md bg-good px-4 py-2 text-sm font-semibold text-white">
                {ui.lessons.finish}
              </button>
            )}
          </div>
        </Card>
      </div>

      {/* The step list: folded under the step on a phone, a sidebar on a wide screen. */}
      <details className="rounded-lg border border-te-ink/10 bg-white xl:hidden">
        <summary className="cursor-pointer px-3 py-2 text-sm font-semibold">
          {ui.lessons.stepsNav} ({lesson.steps.length})
        </summary>
        {stepList}
      </details>
      <nav aria-label={ui.lessons.stepsNav} className="hidden rounded-lg border border-te-ink/10 bg-white xl:sticky xl:top-20 xl:block xl:self-start">
        {stepList}
      </nav>
    </div>
  );
}

function StepList({ lesson, index, setIndex }: { lesson: Lesson; index: number; setIndex: (i: number) => void }) {
  const { hover } = useApp();
  return (
    <ol className="max-h-[70vh] space-y-1 overflow-auto p-2 text-sm">
      {lesson.steps.map((s, i) => (
        <li key={s.id}>
          {s.part && (
            <p className={`px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-te-ink/50 ${i > 0 ? "mt-3" : ""}`}>{s.part}</p>
          )}
          <button
            type="button"
            onClick={() => setIndex(i)}
            onMouseEnter={() => hover(s.controls.length ? s.controls : null)}
            onMouseLeave={() => hover(null)}
            className={`w-full rounded px-2 py-1 text-left ${i === index ? "bg-te-orange/15 font-semibold" : "hover:bg-te-ink/5"} ${
              i < index ? "text-te-ink/50" : ""
            }`}
          >
            <span className="mr-1 text-te-ink/40">{i + 1}.</span>
            {stripTokens(s.text).slice(0, 70)}
          </button>
        </li>
      ))}
    </ol>
  );
}

function stripTokens(text: string): string {
  return text.replace(/\[([^\[\]]+)\]/g, "$1");
}
