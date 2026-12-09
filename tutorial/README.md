# K.O. II guided tutorial

A local, offline tutorial in Brazilian Portuguese for the Teenage Engineering EP-133 K.O. II
(guide OS 2.6). It does not talk to the device: the drawn panel only shows where things are
and what they do.

It is built from the official guide mirror in `../mirror`, which is copyrighted by Teenage
Engineering. Keep it local and never publish or deploy it.

## Use

```sh
npm install
npm run build          # → dist/index.html, a single file that opens from file://
open dist/index.html
```

The "fonte" links open the matching section of the offline guide. They need the mirror server
running from the repo root: `python3 -I tools/serve_offline.py`.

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
  - source links;
  - content validation.
- `src/views/`: one component per tab.
- `src/vendor/loosand/`: the panel drawing from loosand/ep133-studio (MIT). The local changes are listed in its README.
- `docs/inventory/` (repo root): the raw inventory extracted from the guide, used by the coverage test.

## Credits

- **Panel drawing:** loosand/ep133-studio (MIT).
- **Combos marked "cheat sheet":** EP-133 K.O. II Cheat Sheet by Joey Harrington (https://ep133.joeyh.org/), CC BY 4.0, reworded.
- **Font:** TenSegTeen, SIL OFL 1.1 (`src/assets/fonts/OFL.txt`).
- **Screen icons:** `src/assets/icon-map.svg` is the icon map from the guide's screen page (Teenage Engineering artwork). The Visor tab crops each icon from it using the `art` box in `content/screen.json`. Keep it local.
