# Prompt: build a guided EP-133 K.O. II tutorial

I just bought a Teenage Engineering EP-133 K.O. II (128 MB) and have never used a sampler. I want a local, interactive, guided tutorial that helps me learn the device and find things fast. Think of it as the official guide reorganized for a beginner: something like `sources/third-party/others/KO II botoes e funcoes.html`, but more complete and more guided.

**What I don't want:** a simulator or a studio. Don't connect to the device: no Web MIDI, no SysEx, no USB. The panel only exists to show me *where* things are and *what* they do.

## Sources, in priority order

1. **Official guide mirror (source of truth)**, in this repo (`/Users/diegorv/Dev/hobbies/geek-music/teenage-ep-133`). It covers OS 2.6.
   - `sources/official/text/<slug>.txt`: plain text of each of the 21 guide pages.
   - `sources/official/data/<slug>.json`: the guide's CMS data, decoded. It is structured (sections, steps, image IDs), so prefer it over the text when you need structure.
   - `sources/official/offline/static/guides/ep-133/<slug>/index.html`: rendered pages, viewable offline. The illustrations are in `sources/official/offline/_cdn/_img/`.
   - `sources/official/offline/`: the exact copy, served by `python3 -I sources/scraper/serve_offline.py` at http://localhost:8133/guides/ep-133.
   - If `sources/official/` is missing, regenerate it with the tools in `sources/scraper/`.
   - This content is copyrighted by Teenage Engineering and is for my personal use only. The tutorial stays local; never publish or deploy it.
2. **UX reference:** `sources/third-party/others/KO II botoes e funcoes.html`. It is a single file in Brazilian Portuguese with these tabs: Explorar, Funções, Lições, Treino, Atalhos, Conceitos, Visor, Sistema. It is based on OS 2.5, so check every fact against the mirror instead of copying it.
3. **Panel layout (code to reuse):** `/Users/diegorv/Dev/hobbies/geek-music/teenage-ep-133-mcp/references/loosand-ep133-studio` (MIT license).
   - `packages/hardware/src/ep133-unit.tsx` + `ep133.css`: the 1:1 panel in React/CSS.
   - `ep133-screen.tsx` + `ep133-screen-data.ts`: the segment display.
   - `tutorial-types.ts`: the tutorial types.
   - Ideas to borrow, from `docs/architecture/OFFICIAL_TUTORIAL_MODULE_ARCHITECTURE.md` and `INTERACTIVE_TUTORIAL_DESIGN.md` (both in Chinese):
     - a registry of control IDs with aliases;
     - parsing button names in text into clickable chips;
     - highlighting the controls involved in a step when hovering it;
     - showing the expected screen state.
   - Ignore the studio, MCP relay, AI coach, synth and device transport parts.
   - If you copy code, keep the MIT notice.
4. **Shortcut list:** `sources/third-party/josephharrington-ep133-cheatsheet/` in this repo. It is a searchable list of button combos (firmware 2.5). Read its `LICENSE.md` before reusing anything, and use it to cross-check that no combo from the guide is missing.

## What the tutorial must do

- **Interactive panel:** clicking any control (buttons, pads, knobs, fader, connectors, screen icons) shows what it does and what it does in each mode. Holding a modifier (SHIFT, a mode button) lights up the controls it combines with.
- **Guided lessons** for an absolute beginner, built from `get-started`, `how-to`, `workflow` and `play-and-record`, for example:
  - make a first beat;
  - sample from the mic or line in;
  - chop a sample;
  - record and edit a pattern;
  - use scenes;
  - effects and punch-in FX;
  - save and back up.

  Each step names the exact controls, highlights them on the panel, and says what I should see on the screen.
- **Concepts:** projects / groups / pads / patterns / scenes / sounds, explained for someone who has never used a sampler.
- **Display:** what every screen icon and readout means.
- **Shortcuts:** a searchable list of every combination in the guide, each lighting up on the panel when selected.
- **Practice:** a quiz, e.g. "how do you do X?", answered by pressing the controls on the panel.
- **Traceability:** every item links back to its source page and section in the offline mirror.
- **Progress:** remember completed lessons and the last position in `localStorage`.
- **Language:** the interface and explanations are in Brazilian Portuguese, like the reference file. Control names stay exactly as printed on the device (SHIFT, MAIN, COMMIT, …).
- **Offline:** it works without internet from a local server or by opening a file.

## How to work

1. **Explore before building.** Read the sources above, then produce a content inventory: every control, every function per mode, every combo, every concept, every screen element, each with a source reference. Show me any gaps or contradictions you find between the mirror, the reference HTML and the cheatsheet.
2. **Propose a plan and stop for my approval.** Cover:
   - the information structure;
   - the stack, with its trade-off. For example: a single self-contained HTML file like the reference, or Vite + React to reuse the loosand panel components directly. Recommend one.
   - what v1 includes and what comes later.

   Show the agent count before spawning any sub-agents.
3. **Keep the content separate from the UI**, as data (for example `content/*.json` or TS modules), with source references. That way the content is checkable and fixable without touching the UI.
4. **Write tests for the logic** (combo lookup, alias parsing, lesson step validation) before implementing it, per my global CLAUDE.md.
5. **Verify with a headless browser only.** Use a Playwright Node script with `headless: true`; never a visible or headed browser, since it steals my focus. Take screenshots of every view and check them yourself.
6. **Report** what is covered, what is missing and what you could not verify.

## Done when

- Every control and every combination described in the guide appears in the tutorial, linked to its source.
- A beginner can follow the "first beat" lesson end to end using only the tutorial and the device.
- It runs offline, and every view passes a headless check: no console errors, no broken images.
