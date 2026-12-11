# K.O. II guided tutorial

A guided tutorial in Brazilian Portuguese for the Teenage Engineering EP-133 K.O. II
(guide OS 2.6), built as a single HTML file that also opens offline. It does not talk to the
device: the drawn panel only shows where things are and what they do.

It is an unofficial fan project, not affiliated with Teenage Engineering. Its facts come from the
official guide. The mirror of that guide is copyrighted by Teenage Engineering and is never published. It is
reached through the `sources` link described in the root README; the tests read it, the build does not.

## Use

```sh
npm install
npm run build          # → dist/index.html, a single file that opens from file://
open dist/index.html
```

During development, run `npm run dev`.

## Check

```sh
npm test               # logic + content integrity (anchors, tokens, references, guide coverage)
npm run build && npm run check   # headless Chromium on file://: every view, lesson and step
```

`npm run check` fails if any of these happens:

- a console error or warning;
- a page error;
- a broken image;
- a missing font;
- any network request.

It writes screenshots to `.screenshots/`.

## Layout

- `content/`: all text, as JSON. See `CONTENT.md` for the rules and `src/content/schema.ts` for the types.
- `src/lib/`: pure logic, tested in `tests/`. It covers:
  - the control registry and its aliases;
  - turning `[TOKENS]` in text into chips;
  - combo lookup and search;
  - quiz checking;
  - progress;
  - content validation.
- `src/views/`: one component per tab.
- `src/vendor/loosand/`: the panel drawing from loosand/ep133-studio (MIT). The local changes are listed in its README.
- `research/inventory/` (through the `research` link at the repo root): the raw inventory extracted from the guide, used by the coverage test.

## Credits

- **Panel drawing:** loosand/ep133-studio (MIT).
- **Combos marked "cheat sheet":** EP-133 K.O. II Cheat Sheet by Joey Harrington (https://ep133.joeyh.org/), CC BY 4.0, reworded.
- **Font:** TenSegTeen, SIL OFL 1.1 (`src/assets/fonts/OFL.txt`).
- **Screen icons:** `src/assets/icon-map.svg` is the icon map from the guide's screen page (Teenage Engineering artwork). The Visor tab crops each icon from it using the `art` box in `content/screen.json`. The app footer credits it.
