# EP-133 K.O. II tutorial

A guided tutorial in Brazilian Portuguese for the Teenage Engineering EP-133 K.O. II, built from the
official guide (OS 2.6). It is an unofficial fan project, not affiliated with Teenage Engineering.

## What is where

```
sources/              material we did not write
├── official          link to the copy of teenage.engineering, kept outside     (not in git)
├── scraper/          our scripts that download sources/official
├── third-party/      community material used as reference                       (not in git)
└── open-source-projects/  community tools that reverse-engineered the device      (not in git)
research/             our analysis of the sources
tutorial/             our tutorial: the app, its content and its tests
```

### `sources/official/`: copy of the official site
Teenage Engineering holds the copyright. Do not publish it. The copy lives outside this repository, in
`../teenage-ep-133-unofficial-mirror`, and `sources/official` is a link to it that stays out of git:

```sh
ln -s ../../teenage-ep-133-unofficial-mirror sources/official
```

`sources/scraper/` regenerates the copy through that link.
- `text/<page>.txt`: plain text of each guide page. This is the source of truth for facts.
- `data/<page>.json`: the guide's CMS data, decoded.
- `raw/<page>.html`: the pages as downloaded.
- `offline/`: the site tree at its original paths, including the EP Sample Tool and the update
  utility.
  - `offline/static/guides/ep-133/<page>/index.html` is the rendered page. Its `id` attributes are
    the only valid anchors for tutorial sources.
  - The drawings are in `offline/_cdn/_img/<id>_opt.svg`.

Regenerate the copy, then serve it at http://localhost:8133/guides/ep-133:

```sh
python3 -I sources/scraper/scrape_ep133.py
python3 -I sources/scraper/scrape_te_apps.py
(cd sources/scraper && npm install) && node sources/scraper/snapshot_static.mjs
python3 -I sources/scraper/serve_offline.py
```

### `sources/third-party/`: community material
Each item has its own licence or copyright. It stays out of git.
- `josephharrington-ep133-cheatsheet/`: a searchable list of button combos (firmware 2.5).
  - It is its own git repository; read its `LICENSE.md` before reusing anything.
  - The tutorial marks facts taken only from it as "Segundo o cheat sheet".
- `others/`:
  - `KO II botoes e funcoes.html`: the reference tutorial (OS 2.5) used for UX ideas.
  - The community Figma file of the panel and PDFs.

### `sources/open-source-projects/`: reverse-engineered tools
Community projects that talk to the device over USB MIDI or read its files: sample managers, the
SysEx protocol, project export to a DAW and a firmware flasher.
- Each is its own git repository with its own licence, and it stays out of git here.
- They help with facts the guide leaves implicit (MIDI mapping, sample formats, project structure).
  They are not a source for UI behaviour, and the tutorial has no provenance kind for them yet.
- Some contain `AGENTS.md` or `CLAUDE.md` files. Those describe their own projects, not this one.

### `research/`: our analysis
- `inventory/`: every control, combo, concept, screen element and procedure extracted from the guide,
  with anchors. The tutorial's coverage test reads `inventory/combos.json`.
- `gaps-review.md` / `.json`: the review of what the tutorial was missing, with a verdict per finding.
- `full-review.md` / `.json`: the review of the tutorial against every source, with a verifier's
  verdict per finding. `full-review/` holds its reusable data: a transcription of every guide drawing
  and the facts taken from the open-source projects.
- `next-steps.md`: the work still open.
- `prompts/`: the brief the tutorial was built from (`guided-tutorial.md`), the brief for the full
  review (`full-review.md`) and the brief for applying its findings (`apply-fixes.md`).

### `tutorial/`: our tutorial
- How to build and use it: [`tutorial/README.md`](tutorial/README.md).
- How to write content: [`tutorial/CONTENT.md`](tutorial/CONTENT.md).

## Deploy

Netlify builds `tutorial/` on every push to `main` (settings in `netlify.toml`) and serves it at
https://ep-133-tutorial.koko.legal.

## Outside this repository

`../hardware-validation/` is a separate firmware-analysis project, with its own git repository and
Python environment. It is not part of this tutorial.
