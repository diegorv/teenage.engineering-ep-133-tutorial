import type { ReactNode } from "react";
import type { KeyStep, PanelId, Provenance, SourceRef, Traceable } from "../content/schema";
import { parseRich } from "../lib/chips";
import { isWildcard } from "../lib/registry";
import { sourceUrl } from "../lib/sources";
import { useApp } from "./context";

const WILDCARD_LABEL = { PAD_ANY: "qualquer pad", PAD_DIGIT: "pad 0–9", GROUP_ANY: "qualquer grupo" } as const;

export function Chip({ control, raw }: { control: string; raw?: string }) {
  const { reg, hover, inspect } = useApp();
  const label = isWildcard(control) ? WILDCARD_LABEL[control] : (raw ?? reg.get(control)?.label ?? control);
  return (
    <button
      type="button"
      className="mx-[1px] inline-flex items-center rounded border border-te-ink/30 bg-white px-1.5 py-[1px] align-baseline font-mono text-[0.8em] font-semibold tracking-wide text-te-ink shadow-[0_1px_0_#0002] hover:border-te-orange hover:bg-te-orange hover:text-white"
      onMouseEnter={() => hover([{ control: control as PanelId, intent: "press" }])}
      onMouseLeave={() => hover(null)}
      onFocus={() => hover([{ control: control as PanelId, intent: "press" }])}
      onBlur={() => hover(null)}
      onClick={() => !isWildcard(control) && inspect(control as PanelId)}
      title="Ver no painel"
    >
      {label}
    </button>
  );
}

export function Rich({ text, className }: { text?: string; className?: string }) {
  const { reg } = useApp();
  if (!text) return null;
  return (
    <span className={className}>
      {parseRich(text, reg.resolve).segments.map((s, i) =>
        s.kind === "text" ? <span key={i}>{s.text}</span> : <Chip key={i} control={s.id} raw={s.raw} />,
      )}
    </span>
  );
}

const VERB: Record<KeyStep["intent"], string> = {
  press: "",
  hold: "segure",
  turn: "gire",
  slide: "deslize",
  double: "2×",
  "power-on": "segure ao ligar",
  plug: "conecte em",
};

/** "segure SHIFT + SOUND" */
export function Keys({ keys }: { keys: KeyStep[] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {keys.map((k, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-te-ink/50">+</span>}
          {VERB[k.intent] && k.intent !== "double" && <span className="text-xs text-te-ink/60">{VERB[k.intent]}</span>}
          <Chip control={k.control} />
          {k.or?.map((alt) => (
            <span key={alt} className="inline-flex items-center gap-1">
              <span className="text-xs text-te-ink/60">ou</span>
              <Chip control={alt} />
            </span>
          ))}
          {k.intent === "double" && <span className="text-xs text-te-ink/60">2×</span>}
        </span>
      ))}
    </span>
  );
}

const PROVENANCE: Record<Provenance, { label: string; cls: string; title: string } | null> = {
  guide: null,
  "guide-image": { label: "ilustração do guia", cls: "bg-sky-100 text-sky-900", title: "Aparece só numa ilustração do guia, não no texto." },
  cheatsheet: {
    label: "cheat sheet — não confirmado pelo guia",
    cls: "bg-amber-100 text-amber-900",
    title: "Fonte: EP-133 K.O. II Cheat Sheet, de Joey Harrington (ep133.joeyh.org), CC BY 4.0. O guia oficial não confirma.",
  },
  inferred: { label: "inferido", cls: "bg-violet-100 text-violet-900", title: "Dedução nossa; o guia não diz isso explicitamente." },
};

export function SourceLink({ source: r }: { source: SourceRef }) {
  return (
    <a
      href={sourceUrl(r)}
      target="_blank"
      rel="noreferrer"
      className="text-te-blue underline decoration-dotted underline-offset-2 hover:text-te-orange"
      title={r.note ?? "Abrir no guia (espelho local, porta 8133)"}
    >
      {r.page}
      {r.anchor ? ` § ${r.anchor.trim()}` : ""}
    </a>
  );
}

export function Trace({ item, className = "" }: { item: Traceable; className?: string }) {
  const p = PROVENANCE[item.provenance];
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-te-ink/70 ${className}`}>
      {item.sources.length > 0 && <span>fonte:</span>}
      {item.sources.map((s, i) => (
        <SourceLink key={i} source={s} />
      ))}
      {p && (
        <span className={`rounded px-1.5 py-[1px] font-medium ${p.cls}`} title={p.title}>
          {p.label}
        </span>
      )}
      {item.conflictNote && (
        <span className="rounded bg-red-50 px-1.5 py-[1px] text-red-900" title={item.conflictNote}>
          ⚠ o guia diverge: <Rich text={item.conflictNote} />
        </span>
      )}
    </div>
  );
}

export function Card({ children, className = "", ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-lg border border-te-ink/10 bg-white p-4 shadow-sm ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-md border border-te-ink/20 bg-white px-3 py-2 text-sm outline-none focus:border-te-orange"
    />
  );
}
