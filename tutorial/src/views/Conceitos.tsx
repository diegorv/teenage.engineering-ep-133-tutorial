import { useEffect, useState } from "react";
import { format } from "../i18n/messages";
import { fold } from "../lib/combos";
import { Card, Rich, SearchBox, Trace } from "../ui/bits";
import { useApp } from "../ui/context";

export function Conceitos({ focus }: { focus?: string }) {
  const { content, ui, setPanel } = useApp();
  const [q, setQ] = useState("");
  useEffect(() => setPanel({ highlights: [] }), [setPanel]);
  useEffect(() => {
    if (focus) document.getElementById(`c-${focus}`)?.scrollIntoView({ block: "start" });
  }, [focus]);
  // Native <details> has no light dismiss, so close the "Veja também" popovers on any click outside them.
  useEffect(() => {
    const close = (e: PointerEvent) => {
      for (const d of document.querySelectorAll<HTMLDetailsElement>("details[data-popover][open]"))
        if (!d.contains(e.target as Node)) d.open = false;
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const terms = fold(q).split(/\s+/).filter(Boolean);
  const list = content.concepts.filter((c) => {
    const hay = fold([c.term, c.termEn, c.summary, c.body].join(" "));
    return terms.every((t) => hay.includes(t));
  });

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold">{ui.concepts.title}</h2>
        <p className="mt-1 text-sm text-te-ink/70">{ui.concepts.intro}</p>
        <div className="mt-3">
          <SearchBox value={q} onChange={setQ} placeholder={ui.concepts.search} />
        </div>
      </Card>
      {list.map((c) => (
        <Card key={c.id} id={`c-${c.id}`} className={`relative ${focus === c.id ? "border-te-orange" : ""}`}>
          {c.related.length > 0 && (
            <details data-popover className="absolute top-3 right-3">
              <summary
                className="flex cursor-pointer list-none items-center gap-1 rounded-full border border-te-ink/15 px-2 py-1 text-xs text-te-ink/70 select-none hover:border-te-orange hover:text-te-orange [&::-webkit-details-marker]:hidden"
                title={ui.concepts.seeAlso}
                aria-label={format(ui.concepts.seeAlsoCount, { count: c.related.length })}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
                  <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
                </svg>
                {c.related.length}
              </summary>
              <div className="absolute top-full right-0 z-10 mt-1 w-64 rounded-md border border-te-ink/10 bg-white p-3 text-sm shadow-lg">
                <p className="mb-1 text-xs text-te-ink/60">{ui.concepts.seeAlso}</p>
                <ul className="space-y-1">
                  {c.related.map((id) => (
                    <li key={id}>
                      <a
                        href={`#/conceitos/${id}`}
                        className="text-te-blue underline"
                        onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
                      >
                        {content.concepts.find((x) => x.id === id)?.termEn ?? id}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          )}
          <h3 className="pr-14 text-lg font-semibold">
            {c.termEn}
            {fold(c.term) !== fold(c.termEn) && <span className="ml-2 text-sm font-normal text-te-ink/50">({c.term})</span>}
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
                  <Rich text={n} />
                </li>
              ))}
            </ul>
          )}
          <Trace item={c} className="mt-2" />
        </Card>
      ))}
      {list.length === 0 && <Card>{format(ui.concepts.notFound, { q })}</Card>}
    </div>
  );
}
