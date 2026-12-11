import { useEffect } from "react";
import { format } from "../i18n/messages";
import { highlightsFor } from "../lib/highlight";
import { itemKeys } from "../lib/modes";
import { Card, Keys, Msg, Rich, Trace } from "../ui/bits";
import { useApp } from "../ui/context";
import { ComboRow } from "./Explorar";

export function Modos({ focus }: { focus?: string }) {
  const { content, ui, reg, setPanel, hover } = useApp();
  const mode = content.modes.find((m) => m.id === focus) ?? content.modes[0];

  useEffect(() => setPanel({ highlights: highlightsFor(mode.enter, reg, ui.badges) }), [mode, reg, ui, setPanel]);

  const combo = (id: string) => content.combos.find((c) => c.id === id);

  return (
    <div className="grid gap-4 xl:grid-cols-[220px_1fr]">
      <nav aria-label={ui.modes.nav} className="xl:sticky xl:top-20 xl:self-start">
        <ul className="space-y-1 rounded-lg border border-te-ink/10 bg-white p-2 text-sm">
          {content.modes.map((m) => (
            <li key={m.id}>
              <a
                href={`#/modos/${m.id}`}
                onMouseEnter={() => hover(m.enter.length ? m.enter : null)}
                onMouseLeave={() => hover(null)}
                className={`block rounded px-2 py-1 ${m.id === mode.id ? "bg-te-ink text-white" : "hover:bg-te-ink/5"}`}
              >
                {m.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-4">
        <Card>
          <h2 className="text-2xl font-semibold">{mode.name}</h2>
          {mode.enter.length > 0 && (
            <p className="mt-2 text-sm">
              <Msg text={ui.modes.enter} vars={{ keys: <Keys keys={mode.enter} /> }} />
            </p>
          )}
          <p className="mt-2 leading-relaxed">
            <Rich text={mode.summary} />
          </p>
          <Trace item={mode} className="mt-3" />
        </Card>
        {mode.quickMap && (
          <Card>
            <h3 className="font-semibold">{ui.modes.quickMap}</h3>
            <table className="mt-2 w-full text-sm">
              <tbody>
                {mode.quickMap.map((r) => (
                  <tr
                    key={r.label}
                    className="border-t border-te-ink/10 hover:bg-te-orange/10"
                    onMouseEnter={() => hover(combo(r.comboId)?.keys ?? null)}
                    onMouseLeave={() => hover(null)}
                  >
                    <th scope="row" className="w-28 py-1.5 pr-3 text-left align-top font-semibold">
                      {r.label}
                    </th>
                    <td className="py-1.5">
                      <Rich text={r.text} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        {mode.items.map((it, i) => (
          <Card
            key={i}
            onMouseEnter={() => {
              const keys = itemKeys(it, content.combos);
              hover(keys.length ? keys : null);
            }}
            onMouseLeave={() => hover(null)}
          >
            <h3 className="font-semibold">
              <Rich text={it.title} />
            </h3>
            <p className="mt-1 text-sm leading-relaxed">
              <Rich text={it.text} />
            </p>
            {it.screen && (
              <div className="mt-2 rounded-md bg-te-ink p-3 text-sm text-white">
                <p className="text-xs uppercase tracking-wider text-white/50">{ui.modes.onDisplay}</p>
                {it.screen.display && (
                  <p className="my-1 font-[TenSegTeen] text-3xl tracking-wider" aria-label={format(ui.common.displayAria, { text: it.screen.display })}>
                    {it.screen.display}
                  </p>
                )}
                <p>
                  <Rich text={it.screen.text} />
                </p>
                {(it.screen.icons ?? []).length > 0 && (
                  <p className="mt-1 text-xs text-white/70">
                    {format(ui.common.litIcons, {
                      icons: it.screen.icons!.map((id) => content.screen.find((x) => x.id === id)?.name ?? id).join(", "),
                    })}
                  </p>
                )}
              </div>
            )}
            {it.comboIds.length > 0 && (
              <ul className="mt-2 space-y-2">
                {it.comboIds.map((id) => {
                  const c = combo(id);
                  return c ? <ComboRow key={id} combo={c} /> : null;
                })}
              </ul>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
