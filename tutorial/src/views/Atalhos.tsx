import { useEffect, useMemo, useState } from "react";
import { COMBO_CATEGORIES, type Combo, type ComboCategory } from "../content/schema";
import { format, plural } from "../i18n/messages";
import { searchCombos } from "../lib/combos";
import { highlightsFor } from "../lib/highlight";
import { Card, Keys, Msg, Rich, SearchBox, Trace } from "../ui/bits";
import { useApp } from "../ui/context";

export function Atalhos() {
  const { content, ui, locale, reg, setPanel, hover } = useApp();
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
    setPanel({ highlights: selected ? highlightsFor(selected.keys, reg, ui.badges) : [] });
  }, [selected, reg, ui, setPanel]);

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold">{ui.shortcuts.title}</h2>
        <p className="mt-1 text-sm text-te-ink/70">
          {format(ui.shortcuts.intro, {
            guide: content.combos.filter((c) => c.provenance !== "cheatsheet").length,
            cheatsheet: content.combos.filter((c) => c.provenance === "cheatsheet").length,
          })}
        </p>
        <p className="mt-1 text-sm text-te-ink/70">
          <Msg text={ui.shortcuts.howToRead} vars={{ plus: <b>+</b>, arrow: <b>→</b> }} />
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <div className="min-w-[220px] flex-1">
            <SearchBox value={q} onChange={setQ} placeholder={ui.shortcuts.search} />
          </div>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as ComboCategory | "")}
            className="rounded-md border border-te-ink/20 bg-white px-2 text-sm"
            aria-label={ui.shortcuts.category}
          >
            <option value="">{ui.shortcuts.allCategories}</option>
            {COMBO_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ui.shortcuts.categories[c]}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-2 text-xs text-te-ink/50">{plural(ui.shortcuts.results, list.length, locale)}</p>
      </Card>
      <ul className="space-y-2">
        {list.map((c) => (
          <li
            key={c.id}
            role="button"
            tabIndex={0}
            aria-pressed={selected?.id === c.id}
            onClick={() => setSelected(c)}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
              e.preventDefault();
              setSelected(c);
            }}
            onMouseEnter={() => hover(c.keys)}
            onMouseLeave={() => hover(null)}
            className={`cursor-pointer rounded-md border bg-white p-3 shadow-[0_1px_0_#0001] active:bg-te-orange/10 ${
              selected?.id === c.id ? "border-te-orange ring-1 ring-te-orange" : "border-te-ink/15 hover:border-te-orange/60"
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Keys keys={c.keys} />
              <span className="rounded bg-te-ink/5 px-1.5 text-[11px] text-te-ink/60">{ui.shortcuts.categories[c.category]}</span>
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
