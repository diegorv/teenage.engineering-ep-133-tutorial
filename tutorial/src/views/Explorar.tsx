import { useEffect, useMemo, useState } from "react";
import type { Combo, PanelId } from "../content/schema";
import { combosForControl, partnersOf } from "../lib/combos";
import { highlightsFor } from "../lib/highlight";
import { Card, Keys, Rich, Trace } from "../ui/bits";
import { useApp } from "../ui/context";
import type { ControlHighlight } from "../vendor/loosand/tutorial-types";

export function ComboRow({ combo }: { combo: Combo }) {
  const { hover } = useApp();
  return (
    <li
      className="rounded-md border border-te-ink/10 bg-white p-3 hover:border-te-orange/60"
      onMouseEnter={() => hover(combo.keys)}
      onMouseLeave={() => hover(null)}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Keys keys={combo.keys} />
        {combo.context && (
          <span className="text-xs text-te-ink/60">
            <Rich text={combo.context} />
          </span>
        )}
      </div>
      <p className="mt-1 text-sm">
        <Rich text={combo.action} />
      </p>
      <Trace item={combo} className="mt-1" />
    </li>
  );
}

/** Click a control to learn it; a control that is held in combos lights up its partners. */
export function Explorar({ selected }: { selected?: PanelId }) {
  const { content, reg, setPanel, setPanelClick, go } = useApp();
  const [partner, setPartner] = useState<PanelId | null>(null);
  const control = selected ? reg.get(selected) : undefined;

  const partners = useMemo(
    () => (selected ? partnersOf(selected, content.combos, reg) : new Map<PanelId, Combo[]>()),
    [selected, content.combos, reg],
  );
  const related = useMemo(
    () => (selected ? combosForControl(selected, content.combos, reg) : []),
    [selected, content.combos, reg],
  );

  useEffect(() => setPartner(null), [selected]);

  useEffect(() => {
    const highlights: ControlHighlight[] = [];
    if (selected) {
      highlights.push({ id: selected as ControlHighlight["id"], intent: partners.size ? "hold" : "verified", label: partners.size ? "SEGURANDO" : "✓" });
      if (partner) highlights.push(...highlightsFor(partners.get(partner)![0].keys, reg).filter((h) => h.id !== selected));
      else for (const id of partners.keys()) highlights.push({ id: id as ControlHighlight["id"], intent: "press", label: " " });
    }
    setPanel({ highlights, litLayers: selected === "SCREEN" ? undefined : [], segmentText: "" });
  }, [selected, partner, partners, reg, setPanel]);

  useEffect(() => {
    setPanelClick((id) => {
      if (selected && partners.has(id)) setPartner(id);
      else go(`#/explorar/${id}`);
    });
    return () => setPanelClick(null);
  }, [selected, partners, go, setPanelClick]);

  if (!control) {
    return (
      <div className="space-y-4">
        <Card>
          <h2 className="text-xl font-semibold">Explore o K.O. II</h2>
          <p className="mt-2 text-sm leading-relaxed">
            Clique em qualquer botão, pad, knob, no fader, nos conectores ou no visor do desenho ao lado para ver o que
            ele faz em cada modo. Quando um controle é usado <b>segurado</b> em combinações (como <Rich text="[SHIFT]" />),
            os controles que combinam com ele acendem — clique num deles para ver a combinação.
          </p>
          <p className="mt-2 text-sm">
            Primeira vez com um sampler? Comece pela lição{" "}
            <a className="text-te-orange underline" href="#/licoes/conhecer-o-painel">
              Conhecer o painel
            </a>
            .
          </p>
        </Card>
        <Card>
          <h3 className="mb-2 font-semibold">Todos os controles</h3>
          <div className="flex flex-wrap gap-1.5">
            {content.controls.map((c) => (
              <a
                key={c.id}
                href={`#/explorar/${c.id}`}
                className="rounded border border-te-ink/20 bg-white px-2 py-1 font-mono text-xs hover:border-te-orange"
              >
                {c.label}
                {c.secondaryLabel ? <span className="text-te-ink/50"> / {c.secondaryLabel}</span> : null}
              </a>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  const partnerCombos = partner ? partners.get(partner)! : [];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-te-ink/50">{control.name}</p>
            <h2 className="font-mono text-2xl font-semibold">
              {control.label}
              {control.secondaryLabel && <span className="text-te-ink/40"> / {control.secondaryLabel}</span>}
            </h2>
          </div>
          <a href="#/explorar" className="text-sm text-te-ink/60 hover:text-te-orange">
            limpar
          </a>
        </div>
        <p className="mt-2 leading-relaxed">
          <Rich text={control.summary} />
        </p>
        {control.secondaryLabel && control.kind !== "pad" && (
          <p className="mt-2 text-sm text-te-ink/70">
            O nome de baixo, <b className="font-mono">{control.secondaryLabel}</b>, é a função com <Rich text="[SHIFT]" />.
          </p>
        )}
        {control.secondaryLabel && control.kind === "pad" && (
          <p className="mt-2 text-sm text-te-ink/70">
            Acima do pad está impresso <b className="font-mono">{control.secondaryLabel}</b>: é o que o fader controla
            quando você segura <Rich text="[FADER]" /> e aperta este pad.
          </p>
        )}
        <Trace item={control} className="mt-3" />
      </Card>

      {partners.size > 0 && (
        <Card className="border-te-orange/40">
          <h3 className="font-semibold">
            Segurando <span className="font-mono">{control.label}</span>, combina com:
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[...partners.keys()].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setPartner(id)}
                className={`rounded border px-2 py-1 font-mono text-xs ${
                  partner === id ? "border-te-orange bg-te-orange text-white" : "border-te-ink/20 bg-white hover:border-te-orange"
                }`}
              >
                {reg.get(id)?.label ?? id}
              </button>
            ))}
          </div>
          {partner && (
            <ul className="mt-3 space-y-2">
              {partnerCombos.map((c) => (
                <ComboRow key={c.id} combo={c} />
              ))}
            </ul>
          )}
          {!partner && <p className="mt-2 text-xs text-te-ink/60">Clique num controle aceso no painel (ou acima) para ver a combinação.</p>}
        </Card>
      )}

      {control.functions.length > 0 && (
        <Card>
          <h3 className="mb-2 font-semibold">O que faz em cada situação</h3>
          <dl className="divide-y divide-te-ink/10">
            {control.functions.map((f, i) => {
              const combo = f.comboId ? content.combos.find((c) => c.id === f.comboId) : undefined;
              return (
                <div key={i} className="grid gap-1 py-2 sm:grid-cols-[180px_1fr]">
                  <dt className="text-sm text-te-ink/60">
                    <Rich text={f.context} />
                  </dt>
                  <dd className="text-sm">
                    <Rich text={f.action} />
                    {combo && (
                      <span className="ml-2 inline-block">
                        <Keys keys={combo.keys} />
                      </span>
                    )}
                    {f.provenance && f.provenance !== control.provenance && (
                      <Trace item={{ sources: combo?.sources ?? [], provenance: f.provenance }} className="mt-1" />
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </Card>
      )}

      {related.length > 0 && (
        <Card>
          <details>
            <summary className="cursor-pointer font-semibold">
              Todas as combinações com {control.label} ({related.length})
            </summary>
            <ul className="mt-2 space-y-2">
              {related.map((c) => (
                <ComboRow key={c.id} combo={c} />
              ))}
            </ul>
          </details>
        </Card>
      )}
    </div>
  );
}
