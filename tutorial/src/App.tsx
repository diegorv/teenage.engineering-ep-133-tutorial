import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { contentFor } from "./content";
import type { KeyStep, PanelId } from "./content/schema";
import { LOCALES, loadLocale, saveLocale, type Locale } from "./i18n/locales";
import { MESSAGES } from "./i18n/messages";
import { highlightsFor } from "./lib/highlight";
import { loadProgress, saveProgress, setLast, type Progress } from "./lib/progress";
import { createRegistry } from "./lib/registry";
import { Ctx, type AppCtx } from "./ui/context";
import { Panel, type PanelState } from "./ui/Panel";
import type { HardwareControlId } from "./vendor/loosand/tutorial-types";
import { Atalhos } from "./views/Atalhos";
import { Conceitos } from "./views/Conceitos";
import { Explorar } from "./views/Explorar";
import { Licoes } from "./views/Licoes";
import { Modos } from "./views/Modos";
import { Sistema } from "./views/Sistema";
import { Treino } from "./views/Treino";
import { Visor } from "./views/Visor";

// Tab ids are also the URL routes, so they stay the same in every language.
const TABS = ["explorar", "licoes", "modos", "conceitos", "visor", "atalhos", "treino", "sistema"] as const;

type TabId = (typeof TABS)[number];

function parseHash(): { tab: TabId; arg?: string } {
  const [tab, arg] = location.hash.replace(/^#\/?/, "").split("/");
  const known = TABS.some((t) => t === tab);
  return known ? { tab: tab as TabId, arg: arg ? decodeURIComponent(arg) : undefined } : { tab: "explorar" };
}

export function App() {
  const [locale, setLocale] = useState<Locale>(() => loadLocale(localStorage, navigator.languages));
  const content = useMemo(() => contentFor(locale), [locale]);
  const ui = MESSAGES[locale].ui;
  const reg = useMemo(() => createRegistry(content.controls), [content]);
  const [route, setRoute] = useState(parseHash);
  const [progress, setProgress] = useState<Progress>(() => loadProgress(localStorage));
  const [panel, setPanel] = useState<PanelState>({ highlights: [] });
  const [hoverKeys, setHoverKeys] = useState<KeyStep[] | null>(null);
  const panelClick = useRef<((id: HardwareControlId) => void) | null>(null);

  useEffect(() => {
    // Resume where the learner left off when the tutorial opens without a route.
    if (!location.hash && progress.last) {
      location.hash = `#/${progress.last.view}${progress.last.lessonId ? `/${progress.last.lessonId}` : ""}`;
    }
    const onHash = () => setRoute(parseHash());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setHoverKeys(null);
    setProgress((p) => setLast(p, { view: route.tab, lessonId: route.tab === "licoes" ? route.arg : undefined }));
  }, [route.tab, route.arg]);

  useEffect(() => saveProgress(localStorage, progress), [progress]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = ui.app.documentTitle;
  }, [locale, ui]);

  const changeLocale = (l: Locale) => {
    saveLocale(localStorage, l);
    setLocale(l);
  };

  const go = useCallback((hash: string) => {
    location.hash = hash;
  }, []);

  const ctx: AppCtx = useMemo(
    () => ({
      locale,
      ui,
      content,
      reg,
      hover: setHoverKeys,
      setPanel,
      setPanelClick: (fn) => {
        panelClick.current = fn;
      },
      go,
      inspect: (id: PanelId) => go(`#/explorar/${id}`),
    }),
    [locale, ui, content, reg, go],
  );

  const shown: PanelState = hoverKeys ? { ...panel, highlights: highlightsFor(hoverKeys, reg, ui.badges) } : panel;

  const onPanelClick = (id: HardwareControlId) => {
    if (panelClick.current) panelClick.current(id);
    else go(`#/explorar/${id}`);
  };

  return (
    <Ctx.Provider value={ctx}>
      <div className="min-h-screen">
        <header className="sticky top-0 z-40 border-b border-te-ink/10 bg-paper/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <h1 className="text-lg font-light tracking-wide">
              K.O. II <span className="text-te-orange">{ui.app.subtitle}</span>
              <span className="ml-2 text-xs text-te-ink/50">{ui.app.guide}</span>
            </h1>
            <nav className="flex flex-wrap gap-1" aria-label={ui.app.sections}>
              {TABS.map((t) => (
                <a
                  key={t}
                  href={`#/${t}`}
                  aria-current={route.tab === t ? "page" : undefined}
                  className={`rounded-md px-3 py-1.5 text-sm ${
                    route.tab === t ? "bg-te-ink text-white" : "text-te-ink/80 hover:bg-te-ink/10"
                  }`}
                >
                  {ui.tabs[t]}
                </a>
              ))}
            </nav>
            <select
              value={locale}
              onChange={(e) => changeLocale(e.target.value as Locale)}
              aria-label={ui.app.language}
              title={ui.app.language}
              className="ml-auto rounded-md border border-te-ink/20 bg-white px-2 py-1 text-sm"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code} lang={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[minmax(320px,440px)_1fr]">
          <aside className="lg:sticky lg:top-20 lg:self-start" aria-label={ui.app.panel}>
            <Panel state={shown} onControlClick={onPanelClick} />
            <p className="mt-3 text-center text-xs text-te-ink/60">
              {ui.app.panelHint}
            </p>
          </aside>
          <section className="min-w-0">
            {route.tab === "explorar" && <Explorar selected={route.arg as PanelId | undefined} />}
            {route.tab === "licoes" && <Licoes lessonId={route.arg} progress={progress} setProgress={setProgress} />}
            {route.tab === "modos" && <Modos focus={route.arg} />}
            {route.tab === "conceitos" && <Conceitos focus={route.arg} />}
            {route.tab === "visor" && <Visor />}
            {route.tab === "atalhos" && <Atalhos />}
            {route.tab === "treino" && <Treino />}
            {route.tab === "sistema" && <Sistema />}
          </section>
        </main>

        <footer className="mx-auto max-w-[1400px] px-4 pb-8 text-xs text-te-ink/60">
          {ui.app.footer}
        </footer>
      </div>
    </Ctx.Provider>
  );
}
