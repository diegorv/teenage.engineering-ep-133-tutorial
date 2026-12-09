import { useEffect, useMemo, useState } from "react";
import { COMBO_CATEGORIES, type Combo, type ComboCategory } from "../content/schema";
import { searchCombos } from "../lib/combos";
import { highlightsFor } from "../lib/highlight";
import { Card, Keys, Rich, SearchBox, Trace } from "../ui/bits";
import { useApp } from "../ui/context";

const CATEGORY_LABEL: Record<ComboCategory, string> = {
  basico: "Básico",
  projeto: "Projetos",
  som: "Sons",
  sample: "Sampling",
  chop: "Chop",
  sequencer: "Sequencer",
  gravacao: "Gravação",
  pattern: "Patterns",
  cena: "Scenes",
  song: "Song",
  fx: "Efeitos",
  fader: "Fader",
  keys: "KEYS",
  tempo: "Tempo",
  "apagar-desfazer": "Apagar e desfazer",
  sistema: "Sistema",
  "midi-sync": "MIDI e sync",
};

export function Atalhos() {
  const { content, reg, setPanel, hover } = useApp();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<ComboCategory | "">("");
  const [selected, setSelected] = useState<Combo | null>(null);

  const label = (id: string) => reg.get(id)?.label ?? id;
  const list = useMemo(
    () => searchCombos(q, content.combos, label).filter((c) => !cat || c.category === cat),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q, cat, content.combos],
  );

  useEffect(() => {
    setPanel({ highlights: selected ? highlightsFor(selected.keys, reg) : [] });
  }, [selected, reg, setPanel]);

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold">Atalhos</h2>
        <p className="mt-1 text-sm text-te-ink/70">
          Todas as combinações do guia ({content.combos.filter((c) => c.provenance !== "cheatsheet").length}) e as que só
          o cheat sheet da comunidade traz ({content.combos.filter((c) => c.provenance === "cheatsheet").length}, marcadas com ⚠ amarelo).
          Clique numa para acendê-la no painel.
        </p>
        <p className="mt-1 text-sm text-te-ink/70">
          Como ler, igual ao guia: <b>+</b> é combinação (aperte junto; com "segure", o primeiro fica apertado enquanto você
          aperta o outro) e <b>→</b> é sequência (aperte e solte um, depois o outro).
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <div className="min-w-[220px] flex-1">
            <SearchBox value={q} onChange={setQ} placeholder="Buscar (ex.: apagar, shift sound, scene)…" />
          </div>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as ComboCategory | "")}
            className="rounded-md border border-te-ink/20 bg-white px-2 text-sm"
            aria-label="Categoria"
          >
            <option value="">Todas as categorias</option>
            {COMBO_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-2 text-xs text-te-ink/50">{list.length} resultados</p>
      </Card>
      <ul className="space-y-2">
        {list.map((c) => (
          <li
            key={c.id}
            onClick={() => setSelected(c)}
            onMouseEnter={() => hover(c.keys)}
            onMouseLeave={() => hover(null)}
            className={`cursor-pointer rounded-md border bg-white p-3 ${selected?.id === c.id ? "border-te-orange ring-1 ring-te-orange" : "border-te-ink/10 hover:border-te-orange/60"}`}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Keys keys={c.keys} />
              <span className="rounded bg-te-ink/5 px-1.5 text-[11px] text-te-ink/60">{CATEGORY_LABEL[c.category]}</span>
              {c.context && (
                <span className="text-xs text-te-ink/60">
                  <Rich text={c.context} />
                </span>
              )}
            </div>
            <p className="mt-1 text-sm">
              <Rich text={c.action} />
            </p>
            <Trace item={c} className="mt-1" />
          </li>
        ))}
      </ul>
    </div>
  );
}
