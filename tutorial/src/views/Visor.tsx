import { useEffect, useRef, useState } from "react";
import iconMap from "../assets/icon-map.svg";
import { SCREEN_FAMILIES, type PanelId, type ScreenItem } from "../content/schema";
import { fold } from "../lib/combos";
import { itemAtPath } from "../lib/screen";
import { Card, Chip, Rich, SearchBox, Trace } from "../ui/bits";
import { useApp } from "../ui/context";

const KINDS: { kind: ScreenItem["kind"]; title: string; intro: string }[] = [
  { kind: "icon", title: "Ícones", intro: "O visor tem 66 ícones. Passe o mouse para ver onde fica cada um ou clique num botão do painel para ver os ícones dele." },
  { kind: "readout", title: "Leituras", intro: "As áreas do visor que mostram números e níveis." },
  { kind: "message", title: "Mensagens", intro: "Textos que aparecem nos três caracteres do visor." },
];

const FAMILY_TITLE: Record<(typeof SCREEN_FAMILIES)[number], string> = {
  modos: "Modos",
  grupos: "Grupos",
  sequenciador: "Sequenciador e gravação",
  som: "Som e sample",
  niveis: "Fader e níveis",
  efeitos: "Efeitos",
  conexoes: "Conexões e energia",
};

export function Visor() {
  const { content, setPanel, setPanelClick } = useApp();
  const [q, setQ] = useState("");
  const [active, setActive] = useState<ScreenItem[]>([]);
  // A click on the panel: which control, and a counter so clicking it again scrolls again.
  const [pick, setPick] = useState<{ control: PanelId; n: number } | null>(null);
  // Counts clicks on icons of the drawn screen, so each click scrolls to the icon's card.
  const [jump, setJump] = useState(0);
  const cards = useRef(new Map<string, HTMLLIElement>());

  const hover = (s: ScreenItem) => {
    setActive([s]);
    setPick(null);
  };

  useEffect(() => {
    setPanel({
      highlights: pick
        ? [{ id: pick.control, intent: "verified" }]
        : active.length
          ? []
          : [{ id: "SCREEN", intent: "press", label: "VISOR" }],
      litPaths: active.flatMap((s) => s.paths ?? []),
      segmentText: active.length === 1 && active[0].kind === "message" ? active[0].name : "",
      onScreenPathClick: (pathId) => {
        const it = itemAtPath(content.screen, pathId);
        if (!it) return false;
        setQ("");
        setActive([it]);
        setPick(null);
        setJump((n) => n + 1);
        return true;
      },
    });
  }, [active, pick, content, setPanel]);
  useEffect(() => {
    setPanelClick((control) => {
      setQ("");
      setActive(content.screen.filter((s) => s.controls?.includes(control)));
      setPick((p) => ({ control, n: (p?.n ?? 0) + 1 }));
    });
    return () => setPanelClick(null);
  }, [content, setPanelClick]);
  // Keyed on clicks only: scroll once per click, not when hovering changes the selection.
  useEffect(() => {
    if ((pick || jump) && active[0]) cards.current.get(active[0].id)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [pick, jump]);

  const terms = fold(q).split(/\s+/).filter(Boolean);
  const match = (s: ScreenItem) => terms.every((t) => fold([s.name, s.meaning, s.when].join(" ")).includes(t));

  const item = (s: ScreenItem) => (
    <li
      key={s.id}
      ref={(el) => {
        if (el) cards.current.set(s.id, el);
        else cards.current.delete(s.id);
      }}
      onMouseEnter={() => hover(s)}
      onFocus={() => hover(s)}
      tabIndex={0}
      className={`rounded-md border bg-white p-3 ${active.some((a) => a.id === s.id) ? "border-te-orange" : "border-te-ink/10"}`}
    >
      <div className="flex items-center gap-3">
        {s.art && (
          <svg viewBox={s.art.join(" ")} className="h-10 w-auto max-w-40 shrink-0 rounded bg-black" aria-hidden>
            <image href={iconMap} width={866} height={1033} />
          </svg>
        )}
        <p className={s.kind === "message" ? "font-[TenSegTeen] text-2xl tracking-wider" : "font-mono text-sm font-semibold"}>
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
      <Trace item={s} className="mt-1" />
    </li>
  );

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold">Visor</h2>
        <p className="mt-1 text-sm text-te-ink/70">
          O que significa cada ícone, leitura e mensagem do visor.
        </p>
        <div className="mt-3">
          <SearchBox value={q} onChange={setQ} placeholder="Buscar (ex.: BAT, metrônomo, FMT)…" />
        </div>
        {pick && (
          <p className="mt-2 text-sm" role="status">
            {active.length ? (
              <>
                <Chip control={pick.control} />: {active.map((s) => s.name).join(", ")}.
              </>
            ) : (
              <>
                Nenhum ícone do visor é ligado a <Chip control={pick.control} />.
              </>
            )}
          </p>
        )}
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
            {kind === "icon" ? (
              SCREEN_FAMILIES.map((f) => {
                const inFamily = items.filter((s) => s.family === f);
                if (!inFamily.length) return null;
                return (
                  <div key={f} className="space-y-2 pt-2">
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-te-ink/60">
                      {FAMILY_TITLE[f]} <span className="font-normal">({inFamily.length})</span>
                    </h4>
                    <ul className="grid gap-2 md:grid-cols-2">{inFamily.map(item)}</ul>
                  </div>
                );
              })
            ) : (
              <ul className="grid gap-2 md:grid-cols-2">{items.map(item)}</ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
