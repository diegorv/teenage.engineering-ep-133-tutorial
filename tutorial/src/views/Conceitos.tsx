import { useEffect, useState } from "react";
import { fold } from "../lib/combos";
import { Card, Rich, SearchBox, Trace } from "../ui/bits";
import { useApp } from "../ui/context";

export function Conceitos({ focus }: { focus?: string }) {
  const { content, setPanel } = useApp();
  const [q, setQ] = useState("");
  useEffect(() => setPanel({ highlights: [] }), [setPanel]);
  useEffect(() => {
    if (focus) document.getElementById(`c-${focus}`)?.scrollIntoView({ block: "start" });
  }, [focus]);

  const terms = fold(q).split(/\s+/).filter(Boolean);
  const list = content.concepts.filter((c) => {
    const hay = fold([c.term, c.termEn, c.summary, c.body].join(" "));
    return terms.every((t) => hay.includes(t));
  });

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold">Conceitos</h2>
        <p className="mt-1 text-sm text-te-ink/70">
          As ideias por trás do K.O. II, explicadas para quem nunca usou um sampler.
        </p>
        <div className="mt-3">
          <SearchBox value={q} onChange={setQ} placeholder="Buscar conceito (ex.: pattern, scene, chop)…" />
        </div>
      </Card>
      {list.map((c) => (
        <Card key={c.id} id={`c-${c.id}`} className={focus === c.id ? "border-te-orange" : ""}>
          <h3 className="text-lg font-semibold">
            {c.term}
            {c.termEn && fold(c.termEn) !== fold(c.term) && <span className="ml-2 text-sm font-normal text-te-ink/50">({c.termEn})</span>}
          </h3>
          <p className="mt-1 font-medium">
            <Rich text={c.summary} />
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            <Rich text={c.body} />
          </p>
          {c.numbers.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {c.numbers.map((n, i) => (
                <li key={i} className="rounded bg-te-ink/5 px-2 py-0.5 text-xs">
                  {n}
                </li>
              ))}
            </ul>
          )}
          {c.related.length > 0 && (
            <p className="mt-2 text-xs">
              Veja também:{" "}
              {c.related.map((id, i) => (
                <span key={id}>
                  {i > 0 && ", "}
                  <a href={`#/conceitos/${id}`} className="text-te-blue underline">
                    {content.concepts.find((x) => x.id === id)?.term ?? id}
                  </a>
                </span>
              ))}
            </p>
          )}
          <Trace item={c} className="mt-2" />
        </Card>
      ))}
      {list.length === 0 && <Card>Nada encontrado para “{q}”.</Card>}
    </div>
  );
}
