import { useEffect, useMemo, useState } from "react";
import type { PanelId } from "../content/schema";
import { highlightsFor } from "../lib/highlight";
import { checkAnswer, clickCount, matchingCombos, shuffle, type AnswerState } from "../lib/quiz";
import { Card, Keys, Rich, Trace } from "../ui/bits";
import { useApp } from "../ui/context";
import type { ControlHighlight } from "../vendor/loosand/tutorial-types";

/** "How do you do X?" — answered by clicking the controls on the panel, in order. */
export function Treino() {
  const { content, reg, setPanel, setPanelClick } = useApp();
  const items = useMemo(() => shuffle(content.quiz.filter((q) => content.combos.some((c) => c.id === q.comboId))), [content]);
  const [index, setIndex] = useState(0);
  const [pressed, setPressed] = useState<PanelId[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ right: 0, done: 0 });

  const item = items[index];
  const combo = item && content.combos.find((c) => c.id === item.comboId)!;
  const state: AnswerState = combo ? checkAnswer(pressed, combo.keys, reg) : "incomplete";
  const finished = state === "correct" || revealed;
  const elsewhere = state === "wrong" ? matchingCombos(pressed, content.combos, reg).filter((c) => c.id !== combo.id).slice(0, 3) : [];

  useEffect(() => {
    const highlights: ControlHighlight[] = pressed.map((id, i) => ({
      id: id as ControlHighlight["id"],
      intent: state === "wrong" && i === pressed.length - 1 ? "hold" : "verified",
      label: state === "wrong" && i === pressed.length - 1 ? "✗" : String(i + 1),
    }));
    setPanel({ highlights: revealed && combo ? highlightsFor(combo.keys, reg) : highlights });
  }, [pressed, state, revealed, combo, reg, setPanel]);

  useEffect(() => {
    setPanelClick((id) => {
      if (finished) return;
      setPressed((p) => (checkAnswer(p, combo.keys, reg) === "wrong" ? [id] : [...p, id]));
    });
    return () => setPanelClick(null);
  }, [finished, combo, reg, setPanelClick]);

  useEffect(() => {
    if (state === "correct") setScore((s) => ({ right: s.right + 1, done: s.done + 1 }));
  }, [state]);

  if (!item) return <Card>Nenhuma pergunta disponível.</Card>;

  const next = () => {
    if (!finished) setScore((s) => ({ ...s, done: s.done + 1 }));
    setIndex((i) => (i + 1) % items.length);
    setPressed([]);
    setRevealed(false);
  };
  const reveal = () => {
    setRevealed(true);
    setScore((s) => ({ ...s, done: s.done + 1 }));
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Treino</h2>
          <span className="text-sm text-te-ink/60">
            pergunta {index + 1} de {items.length} · acertos {score.right}/{score.done}
          </span>
        </div>
        <p className="mt-1 text-sm text-te-ink/70">
          Responda clicando nos controles do painel, na ordem em que você os usaria (o que se segura vem primeiro).
        </p>
      </Card>

      <Card className="border-te-orange/50">
        <p className="text-lg leading-relaxed">
          <Rich text={item.question} />
        </p>
        <div className="mt-3 min-h-6 text-sm" aria-live="polite">
          {state === "correct" && <span className="font-semibold text-good">✓ Isso mesmo!</span>}
          {state === "wrong" && (
            <>
              <p>
                <span className="font-semibold text-red-700">✗ Não é isso. Clique de novo para recomeçar.</span> A resposta tem{" "}
                {clickCount(combo.keys)} {clickCount(combo.keys) === 1 ? "clique" : "cliques"}.
              </p>
              {elsewhere.length > 0 && (
                <ul className="mt-1 space-y-1 text-te-ink/70">
                  {elsewhere.map((c) => (
                    <li key={c.id}>
                      O que você apertou faz outra coisa ({c.context}): <Rich text={c.action} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
          {state === "incomplete" && pressed.length > 0 && !revealed && <span className="text-te-ink/60">Continue…</span>}
        </div>
        {finished && (
          <div className="mt-2 rounded-md bg-paper p-3 text-sm">
            <p>
              Resposta: <Keys keys={combo.keys} />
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
        <div className="mt-4 flex gap-2">
          {!finished && (
            <>
              <button type="button" onClick={() => setPressed([])} className="rounded-md border border-te-ink/20 px-3 py-2 text-sm">
                limpar
              </button>
              <button type="button" onClick={reveal} className="rounded-md border border-te-ink/20 px-3 py-2 text-sm">
                mostrar resposta
              </button>
            </>
          )}
          <button type="button" onClick={next} className="ml-auto rounded-md bg-te-orange px-4 py-2 text-sm font-semibold text-white">
            próxima →
          </button>
        </div>
      </Card>
    </div>
  );
}
