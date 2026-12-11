import { useEffect, useState } from "react";
import { matchSetting } from "../lib/system";
import { Card, Rich, SearchBox, Trace } from "../ui/bits";
import { useApp } from "../ui/context";
import { ComboRow } from "./Explorar";

export function Sistema() {
  const { content, ui, setPanel } = useApp();
  const { settings, effects, topics } = content.system;
  const [q, setQ] = useState("");
  useEffect(() => setPanel({ highlights: [] }), [setPanel]);

  const shown = settings.filter((s) => matchSetting(s, q));
  const groups = [...new Set(shown.map((s) => s.group))];

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{ui.system.effects}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {effects.map((e) => (
            <Card key={e.id}>
              <h3 className="font-semibold">
                {e.name}
                {e.display && <span className="ml-2 font-[TenSegTeen] text-lg tracking-wider text-te-ink/60">{e.display}</span>}
              </h3>
              <p className="mt-1 text-sm">
                <Rich text={e.summary} />
              </p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 text-sm">
                <dt className="font-mono font-semibold">X</dt>
                <dd>
                  <Rich text={e.x} />
                </dd>
                <dt className="font-mono font-semibold">Y</dt>
                <dd>
                  <Rich text={e.y} />
                </dd>
              </dl>
              <Trace item={e} className="mt-2" />
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{ui.system.system}</h2>
        {topics.map((t) => (
          <Card key={t.id}>
            <h3 className="font-semibold">{t.title}</h3>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
              <Rich text={t.body} />
            </p>
            {t.comboIds.length > 0 && (
              <ul className="mt-2 space-y-2">
                {t.comboIds.map((id) => {
                  const c = content.combos.find((x) => x.id === id);
                  return c ? <ComboRow key={id} combo={c} /> : null;
                })}
              </ul>
            )}
            <Trace item={t} className="mt-2" />
          </Card>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{ui.system.settings}</h2>
        <SearchBox value={q} onChange={setQ} placeholder={ui.system.search} />
        {shown.length === 0 && <p className="text-sm text-te-ink/60">{ui.system.none}</p>}
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-te-ink/5 text-left text-xs uppercase tracking-wider text-te-ink/60">
              <tr>
                <th className="px-3 py-2">{ui.system.code}</th>
                <th className="px-3 py-2">{ui.system.path}</th>
                <th className="px-3 py-2">{ui.system.meaning}</th>
              </tr>
            </thead>
            {groups.map((g) => (
              <tbody key={g} className="border-t border-te-ink/10">
                {shown
                  .filter((s) => s.group === g)
                  .map((s) => (
                    <tr key={s.code} className="align-top">
                      <td className="px-3 py-1.5 font-mono">{s.code}</td>
                      <td className="px-3 py-1.5 font-mono whitespace-nowrap">
                        {s.group} {s.value}
                        {s.isDefault && <span className="ml-1 rounded bg-good/15 px-1 text-[10px] text-good">{ui.system.default}</span>}
                      </td>
                      <td className="px-3 py-1.5">
                        <Rich text={s.meaning} />
                        <Trace item={s} className="mt-0.5" />
                      </td>
                    </tr>
                  ))}
              </tbody>
            ))}
          </table>
        </Card>
      </section>
    </div>
  );
}
