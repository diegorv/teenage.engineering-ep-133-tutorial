import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import messages from "@locale";
import kokoLogo from "./assets/koko-133studio-logo.svg";
import { localizeContent } from "./content";
import type { KeyStep, PanelId } from "./content/schema";
import { LOCALE, LOCALES, pageOf, saveLocale, type Locale } from "./i18n/locales";
import { highlightsFor } from "./lib/highlight";
import { loadProgress, saveProgress, setLast, type Progress } from "./lib/progress";
import { createRegistry } from "./lib/registry";
import { centerInScroller, Msg } from "./ui/bits";
import type { Ui } from "./i18n/messages";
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

const REPO = "https://github.com/diegorv/teenage.engineering-ep-133-tutorial";
const KOKO = "https://github.com/diegorv/koko.133studio";

// Tab ids are also the URL routes, so they stay the same in every language.
const TABS = ["explorar", "licoes", "modos", "conceitos", "visor", "atalhos", "treino", "sistema"] as const;

type TabId = (typeof TABS)[number];

function parseHash(): { tab: TabId; arg?: string } {
  const [tab, arg] = location.hash.replace(/^#\/?/, "").split("/");
  const known = TABS.some((t) => t === tab);
  return known ? { tab: tab as TabId, arg: arg ? decodeURIComponent(arg) : undefined } : { tab: "explorar" };
}

// This page is built for one language (scripts/build.mjs); the others are sibling pages.
const content = localizeContent(messages.content);
const ui = messages.ui;

export function App() {
  const reg = useMemo(() => createRegistry(content.controls), []);
  const [route, setRoute] = useState(parseHash);
  const [progress, setProgress] = useState<Progress>(() => loadProgress(localStorage));
  const [panel, setPanel] = useState<PanelState>({ highlights: [] });
  const [hoverKeys, setHoverKeys] = useState<KeyStep[] | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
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

  const changeLocale = (l: Locale) => {
    saveLocale(localStorage, l);
    location.href = pageOf(l, location.hash, "..");
  };

  const go = useCallback((hash: string) => {
    location.hash = hash;
  }, []);

  const ctx: AppCtx = useMemo(
    () => ({
      locale: LOCALE,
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
    [reg, go],
  );

  const home = route.tab === "explorar" && !route.arg;
  const shown: PanelState = hoverKeys ? { ...panel, highlights: highlightsFor(hoverKeys, reg, ui.badges) } : panel;

  const onPanelClick = (id: HardwareControlId) => {
    if (panelClick.current) panelClick.current(id);
    else go(`#/explorar/${id}`);
  };

  return (
    <Ctx.Provider value={ctx}>
      <div className="min-h-screen">
        {/* On a phone the panel is what stays pinned to the top, so the header scrolls away. */}
        <header className="border-b border-te-ink/10 bg-paper/95 backdrop-blur lg:sticky lg:top-0 lg:z-40">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <h1 className="min-w-0 text-base font-light tracking-wide sm:text-lg">
              K.O. II <span className="text-te-orange">{ui.app.subtitle}</span>
              <span className="block text-xs text-te-ink/50 sm:ml-2 sm:inline">{ui.app.guide}</span>
            </h1>
            <nav
              className="no-scrollbar order-last -mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto px-4 lg:order-none lg:mx-0 lg:w-auto lg:flex-wrap lg:overflow-visible lg:px-0"
              aria-label={ui.app.sections}
            >
              {TABS.map((t) => (
                <a
                  key={t}
                  href={`#/${t}`}
                  ref={route.tab === t ? centerInScroller : undefined}
                  aria-current={route.tab === t ? "page" : undefined}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm ${
                    route.tab === t ? "bg-te-ink text-white" : "text-te-ink/80 hover:bg-te-ink/10"
                  }`}
                >
                  {ui.tabs[t]}
                </a>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-4">
              <select
                value={LOCALE}
                onChange={(e) => changeLocale(e.target.value as Locale)}
                aria-label={ui.app.language}
                title={ui.app.language}
                className="rounded-md border border-te-ink/20 bg-white px-2 py-1 text-sm"
              >
                {LOCALES.map((l) => (
                  <option key={l.code} value={l.code} lang={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
              <a
                href={REPO}
                aria-label={ui.app.github}
                title={ui.app.github}
                className="text-te-ink/70 hover:text-te-orange"
              >
                <svg viewBox="0 0 16 16" className="h-6 w-6" fill="currentColor" aria-hidden>
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                </svg>
              </a>
            </div>
          </div>
        </header>
        {/* The AI notice tops the home page, where first-time readers land, and sits in the footer elsewhere. */}
        {home && (
          <div className="mx-auto max-w-[1400px] px-4 pt-4 text-center lg:text-left">
            <AiNotice ui={ui} />
          </div>
        )}

        <main className="mx-auto grid max-w-[1400px] gap-6 px-4 pt-3 pb-6 lg:grid-cols-[minmax(320px,440px)_1fr] lg:pt-7">
          {/* On a phone the panel stays pinned to the top at a compact size, so the controls a step, a combo or a
              question lights stay in view while you read; a button hides it. */}
          <aside
            className="sticky top-0 z-30 -mx-4 border-b border-te-ink/10 bg-paper/95 px-4 pt-2 pb-1 backdrop-blur lg:top-20 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
            aria-label={ui.app.panel}
          >
            <div className={panelOpen ? "mx-auto w-[min(100%,28svh)] lg:w-auto" : "hidden lg:block"}>
              <Panel state={shown} onControlClick={onPanelClick} />
            </div>
            <button
              type="button"
              onClick={() => setPanelOpen((o) => !o)}
              aria-expanded={panelOpen}
              className="mx-auto mt-1 block rounded-full border border-te-ink/15 bg-white px-3 py-0.5 text-xs text-te-ink/70 lg:hidden"
            >
              {panelOpen ? ui.app.hidePanel : ui.app.showPanel}
            </button>
            <p className="mt-3 hidden text-center text-xs text-te-ink/60 lg:block">{ui.app.panelHint}</p>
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

        <footer className="mx-auto max-w-[1400px] space-y-3 px-4 pb-8 text-xs text-te-ink/60">
          {!home && <AiNotice ui={ui} />}
          <a href={KOKO} className="inline-flex flex-wrap items-center gap-3 rounded-lg border border-te-ink/10 bg-white px-3 py-2 hover:border-te-orange">
            <img src={kokoLogo} alt="koko.133studio" className="h-5 w-auto" />
            <span className="text-sm text-te-ink/80">{ui.app.koko}</span>
          </a>
          <p>{ui.app.footer}</p>
        </footer>
      </div>
    </Ctx.Provider>
  );
}

function AiNotice({ ui }: { ui: Ui }) {
  return (
    <p
      data-testid="ai-notice"
      className="inline-flex items-start gap-2 rounded-lg border border-te-orange/25 bg-te-orange/[0.06] px-3 py-1.5 text-left text-xs text-te-ink/75"
    >
      <svg viewBox="0 0 16 16" className="mt-px h-3.5 w-3.5 shrink-0 text-te-orange" fill="currentColor" aria-hidden>
        <path d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8z" />
      </svg>
      <span>
        <Msg
          text={ui.app.aiNotice}
          vars={{
            issue: (
              <a href={`${REPO}/issues/new`} className="font-medium text-te-ink underline decoration-te-orange/50 underline-offset-2 hover:text-te-orange">
                {ui.app.openIssue}
              </a>
            ),
          }}
        />
      </span>
    </p>
  );
}
