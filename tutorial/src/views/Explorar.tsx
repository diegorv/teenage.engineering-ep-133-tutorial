import { useEffect, useMemo, useState } from "react";
import type { Combo, PanelId } from "../content/schema";
import { format } from "../i18n/messages";
import { combosForControl, partnersOf } from "../lib/combos";
import { highlightsFor } from "../lib/highlight";
import { Card, Keys, Msg, Rich, Trace } from "../ui/bits";
import { useApp } from "../ui/context";
import type { ControlHighlight } from "../vendor/loosand/tutorial-types";

export function ComboRow({ combo }: { combo: Combo }) {
  const { hover } = useApp();
  return (
    <li
      className="rounded-md border border-te-ink/10 bg-white p-3 hover:border-te-orange/60"
      onMouseEnter={() => hover(combo.keys)}
      onMouseLeave={() => hover(null)}
      onClick={() => hover(combo.keys)}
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
  const { content, ui, reg, setPanel, setPanelClick, go } = useApp();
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
      highlights.push({ id: selected as ControlHighlight["id"], intent: partners.size ? "hold" : "verified", label: partners.size ? ui.badges.holding : "✓" });
      if (partner) highlights.push(...highlightsFor(partners.get(partner)![0].keys, reg, ui.badges).filter((h) => h.id !== selected));
      else for (const id of partners.keys()) highlights.push({ id: id as ControlHighlight["id"], intent: "press", label: " " });
    }
    setPanel({ highlights, litLayers: selected === "SCREEN" ? undefined : [], segmentText: "" });
  }, [selected, partner, partners, reg, ui, setPanel]);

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
          <h2 className="text-xl font-semibold">{ui.explore.title}</h2>
          <p className="mt-2 text-sm leading-relaxed">
            <Msg text={ui.explore.intro} vars={{ held: <b>{ui.explore.held}</b> }} />
          </p>
          <p className="mt-2 text-sm">
            <Msg
              text={ui.explore.firstTime}
              vars={{
                lesson: (
                  <a className="text-te-orange underline" href="#/licoes/conhecer-o-painel">
                    {content.lessons.find((l) => l.id === "conhecer-o-painel")?.title}
                  </a>
                ),
              }}
            />
          </p>
        </Card>
        <Card>
          <h3 className="mb-2 font-semibold">{ui.explore.allControls}</h3>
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
            {ui.common.clear}
          </a>
        </div>
        <p className="mt-2 leading-relaxed">
          <Rich text={control.summary} />
        </p>
        {control.secondaryLabel && control.kind !== "pad" && (
          <p className="mt-2 text-sm text-te-ink/70">
            <Msg text={ui.explore.shiftName} vars={{ name: <b className="font-mono">{control.secondaryLabel}</b> }} />
          </p>
        )}
        {control.secondaryLabel && control.kind === "pad" && (
          <p className="mt-2 text-sm text-te-ink/70">
            <Msg text={ui.explore.padName} vars={{ name: <b className="font-mono">{control.secondaryLabel}</b> }} />
          </p>
        )}
        <Trace item={control} className="mt-3" />
      </Card>

      {partners.size > 0 && (
        <Card className="border-te-orange/40">
          <h3 className="font-semibold">
            <Msg text={ui.explore.holding} vars={{ control: <span className="font-mono">{control.label}</span> }} />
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
          {!partner && <p className="mt-2 text-xs text-te-ink/60">{ui.explore.pickPartner}</p>}
        </Card>
      )}

      {control.functions.length > 0 && (
        <Card>
          <h3 className="mb-2 font-semibold">{ui.explore.functions}</h3>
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
              {format(ui.explore.allCombos, { control: control.label, count: related.length })}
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
