import { useEffect, useState } from "react";
import iconMap from "../assets/icon-map.svg";
import type { ScreenItem } from "../content/schema";
import { fold } from "../lib/combos";
import { Card, Rich, SearchBox, Trace } from "../ui/bits";
import { useApp } from "../ui/context";

const KINDS: { kind: ScreenItem["kind"]; title: string; intro: string }[] = [
  { kind: "icon", title: "Ícones", intro: "O visor tem 66 ícones. Passe o mouse para ver onde fica cada um (quando o desenho do painel tem esse ícone)." },
  { kind: "readout", title: "Leituras", intro: "As áreas do visor que mostram números e níveis." },
  { kind: "message", title: "Mensagens", intro: "Textos que aparecem nos três caracteres do visor." },
];

export function Visor() {
  const { content, setPanel, setPanelClick } = useApp();
  const [q, setQ] = useState("");
  const [active, setActive] = useState<ScreenItem | null>(null);

  useEffect(() => {
    setPanel({
      highlights: active ? [] : [{ id: "SCREEN", intent: "press", label: "VISOR" }],
      litLayers: active?.layer ? [active.layer] : [],
      segmentText: active?.kind === "message" ? active.name : "",
    });
  }, [active, setPanel]);
  useEffect(() => {
    setPanelClick(() => {});
    return () => setPanelClick(null);
  }, [setPanelClick]);

  const terms = fold(q).split(/\s+/).filter(Boolean);
  const match = (s: ScreenItem) => terms.every((t) => fold([s.name, s.meaning, s.when].join(" ")).includes(t));

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold">Visor</h2>
        <p className="mt-1 text-sm text-te-ink/70">
          O que significa cada ícone, leitura e mensagem do visor. Itens marcados “ilustração do guia” só aparecem no
          mapa de ícones desenhado no guia.
        </p>
        <div className="mt-3">
          <SearchBox value={q} onChange={setQ} placeholder="Buscar (ex.: BAT, metrônomo, FMT)…" />
        </div>
      </Card>
      {KINDS.map(({ kind, title, intro }) => {
        const items = content.screen.filter((s) => s.kind === kind && match(s));
        if (!items.length) return null;
        return (
          <section key={kind} className="space-y-2">
            <h3 className="text-lg font-semibold">
              {title} <span className="text-sm font-normal text-te-ink/50">({items.length})</span>
            </h3>
            <p className="text-sm text-te-ink/70">{intro}</p>
            <ul className="grid gap-2 md:grid-cols-2">
              {items.map((s) => (
                <li
                  key={s.id}
                  onMouseEnter={() => setActive(s)}
                  onFocus={() => setActive(s)}
                  tabIndex={0}
                  className={`rounded-md border bg-white p-3 ${active?.id === s.id ? "border-te-orange" : "border-te-ink/10"}`}
                >
                  <div className="flex items-center gap-3">
                    {s.art && (
                      <svg viewBox={s.art.join(" ")} className="h-10 w-auto max-w-40 shrink-0 rounded bg-black" aria-hidden>
                        <image href={iconMap} width={866} height={1033} />
                      </svg>
                    )}
                    <p className={kind === "message" ? "font-[TenSegTeen] text-2xl tracking-wider" : "font-mono text-sm font-semibold"}>
                      {s.name}
                    </p>
                  </div>
                  <p className="mt-1 text-sm">
                    <Rich text={s.meaning} />
                  </p>
                  {s.when && (
                    <p className="mt-1 text-xs text-te-ink/60">
                      <Rich text={s.when} />
                    </p>
                  )}
                  {kind === "icon" && !s.layer && <p className="mt-1 text-[11px] text-te-ink/40">(não destacado no desenho)</p>}
                  <Trace item={s} className="mt-1" />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
