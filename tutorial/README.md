# K.O. II guided tutorial

A guided tutorial in Brazilian Portuguese, English, Spanish and Japanese for the Teenage Engineering EP-133 K.O. II
(guide OS 2.6), built as one single HTML file per language that also opens offline. It does not talk to the
device: the drawn panel only shows where things are and what they do.

It is an unofficial fan project, not affiliated with Teenage Engineering. Its facts come from the
official guide. The mirror of that guide is copyrighted by Teenage Engineering and is never published. It is
reached through the `sources` link described in the root README; the tests read it, the build does not.

## Use

```sh
npm install
npm run build          # → dist/<language>/index.html, one single file per language that opens from file://
open dist/index.html   # the root sends you to your language's page
```

During development, run `npm run dev` (pt-BR) or `LOCALE=en npm run dev`. The language selector links to the
built pages, so it only works after `npm run build`.

## Languages

Each language has its own page and URL: `/pt-BR/`, `/en/`, `/es/`, `/ja/`. Each page holds only its own
language and links to the others with `hreflang`. The site root (`dist/index.html`) is a small page that sends
the reader to the language they picked before, else to their browser's language (pt-BR for any Portuguese),
else to English. Only the root redirects. The selector in the header opens the same view in another language
and saves the choice. Counts use each language's plural rules (`Intl.PluralRules`): a plural string in the
locale files is a `{ "one", "other" }` pair.

## Check

```sh
npm test               # logic + content integrity (anchors, tokens, references, guide coverage, translations)
npm run build && npm run check   # headless Chromium on file://: the root redirect, then every view, lesson and step, in every language
```

`npm run check` fails if any of these happens:

- a console error or warning;
- a page error;
- a broken image;
- a missing font;
- any network request;
- a root that does not send the browser's language to its page, or a `{placeholder}` left on the page.
- on a phone-sized screen (390×844): a view that scrolls sideways, or a panel out of view next to a lesson step or a
  practice question. On a phone the panel stays pinned to the top at a compact size, with a button that hides it.

It writes screenshots to `.screenshots/<language>/`.

## Layout

- `content/`: the structure of the content (ids, keys, sources), the same in every language.
- `locales/`: one file per language with every string a reader sees: the app's (`ui`) and the content's (`content`).
  See `CONTENT.md` for the rules and `src/content/schema.ts` for the types.
- `src/i18n/`: the list of languages, browser detection, plurals, and the join of structure and text.
- `scripts/build.mjs`: runs Vite once per language (`LOCALE=<code>`, which `vite.config.ts` points `@locale` at)
  and once for the root page (`root.html`, `src/root.ts`).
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
- **koko.133studio logo:** `src/assets/koko-133studio-logo.svg`, from the author's koko.133studio (https://github.com/diegorv/koko.133studio, MIT); the footer links to it.
