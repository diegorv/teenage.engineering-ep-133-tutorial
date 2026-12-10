import { SCENARIO_GROUPS, type Scenario } from "../content/schema";
import { Rich, Trace } from "../ui/bits";
import { useApp } from "../ui/context";

const GROUP_TITLE: Record<Scenario["group"], string> = {
  projetos: "Projetos",
  gravar: "Gravar e regravar",
  som: "Som e sample",
  efeitos: "Efeitos",
  conexoes: "Ligar a outros aparelhos",
  scenes: "Scenes e song",
  desfazer: "Desfazer e apagar",
  ajustes: "Ajustes do aparelho",
  computador: "Computador: backup e atualização",
};

/** Short how-to cards for everyday situations, listed under the lessons. Hovering a step lights its controls. */
export function Cenarios() {
  const { content } = useApp();
  return (
    <section className="space-y-2">
      <h2 className="pt-3 text-xl font-semibold">Cenários básicos</h2>
      <p className="text-sm text-te-ink/70">
        Respostas rápidas para o dia a dia. Abra um card e passe o mouse num passo para ver os controles no painel.
      </p>
      {SCENARIO_GROUPS.map((g) => (
        <div key={g} className="space-y-2 pt-2">
          <h3 className="text-sm font-semibold tracking-wide text-te-ink/60 uppercase">{GROUP_TITLE[g]}</h3>
          <div className="grid items-start gap-2 md:grid-cols-2">
            {content.scenarios
              .filter((s) => s.group === g)
              .map((s) => (
                <ScenarioCard key={s.id} scenario={s} />
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function ScenarioCard({ scenario: s }: { scenario: Scenario }) {
  const { hover, content } = useApp();
  return (
    <details id={`cenario-${s.id}`} className="group rounded-lg border border-te-ink/10 bg-white open:border-te-orange">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold select-none [&::-webkit-details-marker]:hidden">
        {s.title}
        <span className="text-te-ink/40 transition-transform group-open:rotate-90">▸</span>
      </summary>
      <div className="px-4 pb-4">
        <p className="text-sm text-te-ink/70">
          <Rich text={s.summary} />
        </p>
        <ol className="mt-2 space-y-1">
          {s.steps.map((st, i) => (
            <li
              key={i}
              className="flex gap-2 rounded px-2 py-1 text-sm hover:bg-te-orange/10"
              onMouseEnter={() => hover(st.controls.length ? st.controls : null)}
              onMouseLeave={() => hover(null)}
            >
              <span className="font-semibold text-te-orange">{i + 1}.</span>
              <span>
                <Rich text={st.text} />
                {st.expect && (
                  <span className="mt-1 flex items-start gap-2 rounded bg-te-ink px-2 py-1 text-xs text-white">
                    {st.expect.display && (
                      <span className="font-[TenSegTeen] text-lg leading-tight tracking-wider" aria-label={`visor: ${st.expect.display}`}>
                        {st.expect.display}
                      </span>
                    )}
                    <span className="py-0.5">
                      <Rich text={st.expect.text} />
                      {(st.expect.icons ?? []).length > 0 && (
                        <span className="block text-white/70">
                          Ícones acesos: {st.expect.icons!.map((id) => content.screen.find((x) => x.id === id)?.name ?? id).join(", ")}
                        </span>
                      )}
                    </span>
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
        {s.warning && (
          <p className="mt-2 rounded bg-amber-50 px-2 py-1 text-xs text-amber-900">
            ⚠ <Rich text={s.warning} />
          </p>
        )}
        <Trace item={s} className="mt-2" />
      </div>
    </details>
  );
}
