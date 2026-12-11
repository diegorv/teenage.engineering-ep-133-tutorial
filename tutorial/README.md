# K.O. II tutorial: technical guide

How the tutorial is built, tested, translated and deployed. What the tutorial is and what each section does is in
the [root README](../README.md); the rules for writing and translating content are in [`CONTENT.md`](CONTENT.md).

The site is a React + TypeScript app built with Vite into one self-contained HTML file per language, so each page
also opens offline from `file://`. It never talks to the device: the drawn panel only shows where things are.

## Repository layout

- `tutorial/`: the app, its content, its translations and its tests (this folder).
- `tutorial/vercel.json`: the build settings of the site on Vercel.
- `sources`, `research`: links to the private material the tutorial was written from; see
  [Sources and research](#sources-and-research). They stay out of git.

Inside `tutorial/`:

- `content/`: the structure of the content (ids, keys, sources, provenance), the same in every language.
- `locales/`: one file per language with every string a reader sees: the app's (`ui`) and the content's
  (`content`). See `CONTENT.md` for the rules and `src/content/schema.ts` for the types.
- `src/i18n/`: the list of languages, browser detection, plurals, and the join of structure and text.
- `src/lib/`: pure logic, tested in `tests/`:
  - the control registry and its aliases;
  - turning `[TOKENS]` in text into chips;
  - combo lookup and search;
  - quiz checking;
  - progress;
  - content validation.
- `src/views/`: one component per tab. `src/ui/`: the shared pieces (panel, chips, cards).
- `src/vendor/loosand/`: the panel drawing from loosand/ep133-studio (MIT). The local changes are listed in its README.
- `scripts/build.mjs`: the build (see [Languages](#languages)). `scripts/headless-check.mjs`: the browser check.
- `root.html`, `src/root.ts`: the site root page, which picks a language.

## Build and run

Node 26 (the version the Vercel project uses).

```sh
npm install
npm run build          # → dist/<language>/index.html, one single file per language, and dist/index.html
open dist/index.html   # the root sends you to your language's page
```

During development, run `npm run dev` (pt-BR) or `LOCALE=en npm run dev`. The language selector links to the
built pages, so it only works after `npm run build`.

## Languages

Each language has its own page and URL: `/pt-BR/`, `/en/`, `/es/`, `/fr/`, `/de/`, `/ja/`, `/zh-CN/`.

- **Build:** `scripts/build.mjs` runs Vite once per language with `LOCALE=<code>`; `vite.config.ts` points the
  `@locale` import at `locales/<code>.json`, so each page holds only its own language. A last run builds the root
  page.
- **Root and detection:** the root page sends the reader to the language they picked before, else to the first
  of the browser's languages the tutorial has (matched by primary subtag: any Portuguese goes to pt-BR, any Chinese
  to zh-CN), else to English. It keeps the route (`#/...`). Only the root redirects.
- **Switching:** the header selector opens the same view in another language and saves the choice in
  `localStorage`.
- **SEO:** every page has `<html lang>` and `hreflang` links to the others, plus `x-default` for the root.
- **Text:** pt-BR is the source language. UI strings may hold `{placeholders}`; counts use the language's plural
  rules (`Intl.PluralRules`) through `{ "one", "other" }` pairs.
- **AI notice:** the text was written and translated with AI. The home page (Explore with nothing selected) says so
  under the header and every other page in the footer, with a link to a new GitHub issue for reporting mistakes.
- **Adding a language:** see the end of `CONTENT.md`.

## Tests and checks

```sh
npm test                          # logic, content integrity and translations
npm run build && npm run check    # headless Chromium on file://, in every language
```

`npm test` checks that every source anchor exists in the guide, that every combo the guide lists is covered, and
that every translation has the keys, controls, placeholders and quoted titles of pt-BR. The guide's anchors and
combos come from `tests/guide-index.json` (see [Sources and research](#sources-and-research)), so the tests run
without the private folder.

`npm run check` opens the built site in every language and visits every view, lesson and lesson step. It fails if
any of these happens:

- a console error or warning, a page error, a broken image or a missing font;
- any network request;
- a root that does not send the browser's language to its page, a missing `hreflang` link or a `{placeholder}`
  left on the page;
- on a phone-sized screen (390×844): a view that scrolls sideways, or a panel out of view next to a lesson step or
  a practice question.

It writes screenshots to `.screenshots/<language>/`.

## Sources and research

The material the tutorial was written from is not in this repository: the copy of the official guide, which is
copyrighted by Teenage Engineering and is never published, the community material and our analysis of them. It
is in a private folder next to the repository, `../teenage-ep-133-unofficial-mirror`, under `sources/` and
`research/`.

Neither the build nor the tests need that folder. What the tests check against is in `tests/guide-index.json`: the
element ids of every page of the guide (the only valid anchors) and the combo ids of
`research/inventory/combos.json`. Regenerate it after the copy of the guide or the inventory changes:

```sh
npm run guide-index
```

That script, and writing content, need the folder. With it in place, link it from the repository root:

```sh
ln -s ../teenage-ep-133-unofficial-mirror/sources sources
ln -s ../teenage-ep-133-unofficial-mirror/research research
```

The paths under `sources/` and `research/` that `CONTENT.md` names go through these links.

## Deploy

The site is hosted on Vercel, in the project `ep-133-tutorial` with `tutorial/` as its root directory. Every push
to `main` builds it with the settings in `vercel.json` and publishes it to production; a failed build leaves the live
site as it was. A push to any other branch gets its own preview URL and does not touch the live site.

Vercel runs `npm test` and then the build, which includes the type check, so a failing test stops the deploy. It
does not run the browser check, which needs Chromium: run it before pushing.

```sh
npm run build && npm run check
```

## Third-party files

- `src/vendor/loosand/`: panel drawing from loosand/ep133-studio (MIT).
- `src/assets/fonts/`: TenSegTeen, SIL OFL 1.1 (`OFL.txt`).
- `src/assets/icon-map.svg`: the icon map from the guide's screen page (Teenage Engineering artwork). The Display
  tab crops each icon from it using the `art` box in `content/screen.json`; the footer credits it.
- `src/assets/koko-133studio-logo.svg`: from the author's koko.133studio (MIT); the footer links to it.
- Combos marked `"provenance": "cheatsheet"`: EP-133 K.O. II Cheat Sheet by Joey Harrington
  (https://ep133.joeyh.org/), CC BY 4.0, reworded.

## Outside this repository

`../hardware-validation/` is a separate firmware-analysis project, with its own git repository and Python
environment. It is not part of this tutorial.
