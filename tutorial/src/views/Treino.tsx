import { useEffect, useMemo, useState } from "react";
import type { Combo, Concept, PanelId, QuizItem } from "../content/schema";
import { format } from "../i18n/messages";
import { highlightsFor } from "../lib/highlight";
import { checkAnswer, clickCount, matchingCombos, shuffle, type AnswerState } from "../lib/quiz";
import { Card, Keys, Msg, Rich, Trace } from "../ui/bits";
import { useApp } from "../ui/context";
import type { ControlHighlight } from "../vendor/loosand/tutorial-types";

/** Reports the outcome of a question once: true when answered right, false when revealed or answered wrong. */
type OnResult = (right: boolean) => void;

/** "How do you do X?" answered on the panel, and multiple-choice questions about concepts. */
export function Treino() {
  const { content, ui } = useApp();
  const items = useMemo(
    () => shuffle(content.quiz.filter((q) => (q.comboId ? content.combos.some((c) => c.id === q.comboId) : true))),
    [content],
  );
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState({ right: 0, done: 0 });

  const item = items[index];
  if (!item) return <Card>{ui.practice.none}</Card>;

  const onResult: OnResult = (right) => {
    setAnswered(true);
    setScore((s) => ({ right: s.right + (right ? 1 : 0), done: s.done + 1 }));
  };
  const next = () => {
    if (!answered) setScore((s) => ({ ...s, done: s.done + 1 }));
    setIndex((i) => (i + 1) % items.length);
    setAnswered(false);
  };
  const combo = item.comboId ? content.combos.find((c) => c.id === item.comboId) : undefined;
  const concept = item.conceptId ? content.concepts.find((c) => c.id === item.conceptId) : undefined;

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{ui.practice.title}</h2>
          <span className="text-sm text-te-ink/60">
            {format(ui.practice.progress, { n: index + 1, total: items.length, right: score.right, done: score.done })}
          </span>
        </div>
        <p className="mt-1 text-sm text-te-ink/70">{ui.practice.intro}</p>
      </Card>

      <Card className="border-te-orange/50">
        <p className="text-lg leading-relaxed">
          <Rich text={item.question} />
        </p>
        {combo ? (
          <ComboQuestion key={item.id} item={item} combo={combo} onResult={onResult} />
        ) : (
          concept && <ChoiceQuestion key={item.id} item={item} concept={concept} onResult={onResult} />
        )}
        <div className="mt-4 flex">
          <button
            type="button"
            data-testid="next-question"
            onClick={next}
            className="ml-auto rounded-md bg-te-orange px-4 py-2 text-sm font-semibold text-white"
          >
            {ui.practice.next}
          </button>
        </div>
      </Card>
    </div>
  );
}

function ComboQuestion({ item, combo, onResult }: { item: QuizItem; combo: Combo; onResult: OnResult }) {
  const { content, ui, reg, setPanel, setPanelClick } = useApp();
  const [pressed, setPressed] = useState<PanelId[]>([]);
  const [revealed, setRevealed] = useState(false);
  const state: AnswerState = checkAnswer(pressed, combo.keys, reg);
  const finished = state === "correct" || revealed;
  const elsewhere = state === "wrong" ? matchingCombos(pressed, content.combos, reg).filter((c) => c.id !== combo.id).slice(0, 3) : [];

  useEffect(() => {
    const highlights: ControlHighlight[] = pressed.map((id, i) => ({
      id: id as ControlHighlight["id"],
      intent: state === "wrong" && i === pressed.length - 1 ? "hold" : "verified",
      label: state === "wrong" && i === pressed.length - 1 ? "✗" : String(i + 1),
    }));
    setPanel({ highlights: revealed ? highlightsFor(combo.keys, reg, ui.badges) : highlights });
  }, [pressed, state, revealed, combo, reg, ui, setPanel]);

  useEffect(() => {
    setPanelClick((id) => {
      if (finished) return;
      setPressed((p) => (checkAnswer(p, combo.keys, reg) === "wrong" ? [id] : [...p, id]));
    });
    return () => setPanelClick(null);
  }, [finished, combo, reg, setPanelClick]);

  useEffect(() => {
    if (state === "correct") onResult(true);
    // onResult changes on every render of the parent; only a new correct answer should report.
  }, [state]);

  const reveal = () => {
    setRevealed(true);
    onResult(false);
  };

  return (
    <>
      <div className="mt-3 min-h-6 text-sm" aria-live="polite">
        {state === "correct" && <span className="font-semibold text-good">{ui.practice.right}</span>}
        {state === "wrong" && (
          <>
            <p>
              <span className="font-semibold text-red-700">{ui.practice.wrong}</span>{" "}
              {clickCount(combo.keys) === 1 ? ui.practice.clicksOne : format(ui.practice.clicksMany, { count: clickCount(combo.keys) })}
            </p>
            {elsewhere.length > 0 && (
              <ul className="mt-1 space-y-1 text-te-ink/70">
                {elsewhere.map((c) => (
                  <li key={c.id}>
                    <Msg text={ui.practice.elsewhere} vars={{ context: c.context }} /> <Rich text={c.action} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {state === "incomplete" && pressed.length > 0 && !revealed && <span className="text-te-ink/60">{ui.practice.keepGoing}</span>}
      </div>
      {finished && (
        <div className="mt-2 rounded-md bg-paper p-3 text-sm">
          <p>
            <Msg text={ui.practice.answer} vars={{ keys: <Keys keys={combo.keys} /> }} />
          </p>
          <p className="mt-1">
            <Rich text={combo.action} />
          </p>
          {item.explanation && (
            <p className="mt-1 text-te-ink/70">
              <Rich text={item.explanation} />
            </p>
          )}
          <Trace item={combo} className="mt-2" />
        </div>
      )}
      {!finished && (
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => setPressed([])} className="rounded-md border border-te-ink/20 px-3 py-2 text-sm">
            {ui.common.clear}
          </button>
          <button type="button" data-testid="reveal" onClick={reveal} className="rounded-md border border-te-ink/20 px-3 py-2 text-sm">
            {ui.practice.reveal}
          </button>
        </div>
      )}
    </>
  );
}

function ChoiceQuestion({ item, concept, onResult }: { item: QuizItem; concept: Concept; onResult: OnResult }) {
  const { ui, setPanel } = useApp();
  const choices = useMemo(() => shuffle([item.answer!, ...item.wrong!]), [item]);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => setPanel({ highlights: [] }), [setPanel]);

  const pick = (choice: string) => {
    if (picked) return;
    setPicked(choice);
    onResult(choice === item.answer);
  };

  return (
    <>
      <ul className="mt-3 space-y-2">
        {choices.map((choice) => {
          const right = choice === item.answer;
          const tone = !picked
            ? "border-te-ink/20 hover:border-te-orange"
            : right
              ? "border-good bg-good/10"
              : choice === picked
                ? "border-red-700 bg-red-50"
                : "border-te-ink/10 opacity-60";
          return (
            <li key={choice}>
              <button
                type="button"
                disabled={!!picked}
                onClick={() => pick(choice)}
                className={`w-full rounded-md border px-3 py-2 text-left text-sm ${tone}`}
              >
                <Rich text={choice} />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 min-h-6 text-sm" aria-live="polite">
        {picked === item.answer && <span className="font-semibold text-good">{ui.practice.right}</span>}
        {picked && picked !== item.answer && <span className="font-semibold text-red-700">{ui.practice.wrongChoice}</span>}
      </div>
      {picked && (
        <div className="mt-2 rounded-md bg-paper p-3 text-sm">
          <p>
            <a href={`#/conceitos/${concept.id}`} className="font-semibold hover:text-te-orange">
              {concept.term}
            </a>
            : <Rich text={concept.summary} />
          </p>
          {item.explanation && (
            <p className="mt-1 text-te-ink/70">
              <Rich text={item.explanation} />
            </p>
          )}
          <Trace item={concept} className="mt-2" />
        </div>
      )}
    </>
  );
}
