# EP-133 K.O. II tutorial

A guided tutorial in Brazilian Portuguese, English, Spanish and Japanese for the Teenage Engineering EP-133 K.O. II, built from the
official guide (OS 2.6). It is an unofficial fan project, not affiliated with Teenage Engineering.

It is served at https://ep-133-tutorial.koko.legal.

## What is where

- `tutorial/`: the app, its content and its tests.
  - How to build and use it: [`tutorial/README.md`](tutorial/README.md).
  - How to write content: [`tutorial/CONTENT.md`](tutorial/CONTENT.md).
- `netlify.toml`: the build settings of the site.

## Sources and research

The material the tutorial was written from is not in this repository: the copy of the official guide,
which is copyrighted by Teenage Engineering, the community material and our analysis of them. It is in a
private folder next to this one, `../teenage-ep-133-unofficial-mirror`, under `sources/` and `research/`.

The build does not need that folder. The content tests do: they check the tutorial against the copy of
the guide and against `research/inventory/combos.json`. With the folder in place, link it:

```sh
ln -s ../teenage-ep-133-unofficial-mirror/sources sources
ln -s ../teenage-ep-133-unofficial-mirror/research research
```

Both links stay out of git. The paths under `sources/` and `research/` that `tutorial/CONTENT.md` and the
tests name go through them.

## Deploy

Netlify builds `tutorial/` on every push to `main` (settings in `netlify.toml`). Each language is served at its
own path (`/pt-BR/`, `/en/`, `/es/`, `/ja/`); `/` sends the reader to one of them.

## Outside this repository

`../hardware-validation/` is a separate firmware-analysis project, with its own git repository and
Python environment. It is not part of this tutorial.
