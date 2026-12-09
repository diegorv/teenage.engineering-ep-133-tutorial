import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { content } from "./content";
import type { KeyStep, PanelId } from "./content/schema";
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

const TABS = [
  { id: "explorar", label: "Explorar" },
  { id: "licoes", label: "Lições" },
  { id: "modos", label: "Modos & Funções" },
  { id: "conceitos", label: "Conceitos" },
  { id: "visor", label: "Visor" },
  { id: "atalhos", label: "Atalhos" },
  { id: "treino", label: "Treino" },
  { id: "sistema", label: "Sistema & Efeitos" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function parseHash(): { tab: TabId; arg?: string } {
  const [tab, arg] = location.hash.replace(/^#\/?/, "").split("/");
  const known = TABS.some((t) => t.id === tab);
  return known ? { tab: tab as TabId, arg: arg ? decodeURIComponent(arg) : undefined } : { tab: "explorar" };
}

export function App() {
  const reg = useMemo(() => createRegistry(content.controls), []);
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

  const go = useCallback((hash: string) => {
    location.hash = hash;
  }, []);

  const ctx: AppCtx = useMemo(
    () => ({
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

  const shown: PanelState = hoverKeys ? { ...panel, highlights: highlightsFor(hoverKeys, reg) } : panel;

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
              K.O. II <span className="text-te-orange">tutorial guiado</span>
              <span className="ml-2 text-xs text-te-ink/50">guia oficial OS 2.6</span>
            </h1>
            <nav className="flex flex-wrap gap-1" aria-label="Seções">
              {TABS.map((t) => (
                <a
                  key={t.id}
                  href={`#/${t.id}`}
                  aria-current={route.tab === t.id ? "page" : undefined}
                  className={`rounded-md px-3 py-1.5 text-sm ${
                    route.tab === t.id ? "bg-te-ink text-white" : "text-te-ink/80 hover:bg-te-ink/10"
                  }`}
                >
                  {t.label}
                </a>
              ))}
            </nav>
          </div>
        </header>

        <main className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[minmax(320px,440px)_1fr]">
          <aside className="lg:sticky lg:top-20 lg:self-start" aria-label="Painel do K.O. II">
            <Panel state={shown} onControlClick={onPanelClick} />
            <p className="mt-3 text-center text-xs text-te-ink/60">
              Clique em qualquer controle do painel. Ele só mostra onde as coisas estão — não toca som.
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
          Conteúdo baseado no guia oficial do EP-133 K.O. II © teenage engineering — cópia local para uso pessoal; não
          publique. Desenho do painel: loosand/ep133-studio (MIT). Itens marcados “cheat sheet” vêm do EP-133 K.O. II
          Cheat Sheet de Joey Harrington (ep133.joeyh.org), CC BY 4.0. Fonte TenSegTeen (SIL OFL 1.1). Os links de
          fonte abrem o espelho do guia: rode <code>python3 -I tools/serve_offline.py</code> na raiz do repositório.
        </footer>
      </div>
    </Ctx.Provider>
  );
}
