# Next steps for the tutorial

What is still open from section 5 (UX) of `research/gaps-review.md`, plus the facts that only the device
can settle. Every item below is a separate commit. The working rules in `tutorial/CONTENT.md` still
apply:
- check facts in `sources/official/text` and the rendered guide drawings;
- write the test first when behaviour changes;
- after each change run `npm test`, then `npm run build && npm run check`;
- take your own headless screenshots of the views the check does not open.

Finding ids in brackets point to `research/gaps-review.json`. Section G lists what the fix run of
`research/full-review.json` left open; its ids point to that file, and `research/full-review-status.json`
has the status of every finding. Section H does the same for the fix run of
`research/post-fix-review.json`, with `research/post-fix-review-status.json`.

## E. Other UX

### E1. OS badges and a "Novidades" view
[`reference-html:os-version-badges`, `cheatsheet:ux-os-badge-not-rendered`, `whats-new:version-badges-ux`]
- **Now:** 36 combos already carry `os` (19 in `combos/guide-1.json`, 17 in `guide-2.json`), but no view
  shows it.
- **To do:**
  - Render a small badge (e.g. `OS 2.5`) in `ComboRow` (`src/views/Explorar.tsx`), so it shows
    everywhere combos are listed.
  - Add a "Novidades" list grouped by OS version. It can be a section of Atalhos or its own tab; ask
    the user which.
- **Verify:** a test that groups combos by `os`; headless run of the new view.

### E2–E7. Diagrams (own inline SVG, pt-BR labels)
[`old-guide-1:diagrama-hierarquia-commit`, `old-guide-2:diagram-note-interval-grid`,
`old-guide-2:diagram-project-timeline`, `effects-supreme:fx-signal-flow-diagram`,
`old-guide-3:fx-conceptual-diagrams`, `functions:diagrams-ux`, `old-guide-2:diagrams-sound-edit`,
`reference-html:conceitos-hierarchy-diagram`]

The user chose simple SVGs of our own over embedding the guide's drawings. Each one must match the
guide's text and the rendered drawings (`rsvg-convert -w 1400 -b white sources/official/offline/_cdn/_img/<id>_opt.svg`).
Place each next to the concept or mode it explains. The likely seam is an optional `diagram` id on
`Concept`, rendered by a small component map; keep it minimal.

| # | Diagram | Facts to show | Source |
|---|---|---|---|
| E2 | Project hierarchy and commit | 9 projects, 4 groups each, 99 patterns per group, 99 scenes, a 99-position song; commit duplicates the scene | concepts `projeto`, `grupo`, `scene`, `song`, `commit`; modes 8.3 |
| E3 | Note interval grid | Steps per bar for 1/1 … 1/32, including 1/8T = 12 and 1/16T = 24 | buttons-and-combos 4.7 drawings; concept `intervalo-de-nota` |
| E4 | FX signal flow | Groups → send (fader) → master FX → compressor (OUTPUT) → out; line in → FX | effects 11; concept `efeitos`, `compressor-geral` |
| E5 | Delay, reverb, filter, sidechain | What X and Y change in each | effects 11.1–11.9.1. The filter drawing swaps the X/Y labels against the text (`effects-supreme:filter-diagram-xy-conflict`); follow the text and keep the existing `conflictNote` |
| E6 | LOOP and chop | LOOP: LENGTH and SLIDE; chop: slices across pads, IN/OUT points | functions 10.3, 10.5 |
| E7 | MIDI notes per group | Notes 36–83 mapped onto groups A–D | concept `midi`; tech specs |

- **Verify:** a validator test if a `diagram` field is added; headless screenshot of each, compared
  side by side with the guide drawing.

### E8–E10. Atalhos
[`reference-html:atalhos-open-in-explorar`]
- **E8:** clicking a shortcut row opens Explorar with the held key and its partner preselected. Explorar
  has no route argument for a held key yet, so add one (e.g. `#/explorar/SHIFT+SOUND`).
- **E9:** a print layout: a `@media print` stylesheet that hides the panel and the nav.
- **E10:** a filter for "stopped / playing". It needs a reliable signal in combo `context` (strings like
  "Parado", "Tocando"). Check how consistent those strings are before relying on them.
- **Verify:** a route-parsing test for E8; headless print emulation (`page.emulateMedia({ media: "print" })`)
  for E9; a filter test for E10.

### E11–E14. Explorar
[`reference-html:explorar-hold-picker`, `reference-html:explorar-link-to-mode`]
- **E11:** a "Segurar um botão" chip row (SHIFT, MAIN, SOUND, FX, ERASE, RECORD, KEYS, FADER, groups) that
  selects the held modifier.
- **E12:** the physical keyboard Shift key acts as SHIFT while held. Ignore it while focus is in an input.
- **E13:** dim the controls that do not combine with the held one. Dimming means a change to the
  vendored panel (`src/vendor/loosand/`); list it in the vendor README.
- **E14:** a "Ficha completa" link from a control card to the mode it belongs to (`#/modos/<id>`).
- **Verify:** headless keyboard and click tests; a unit test for whatever computes "combines with".

### E15. Panel: I/O marks on the SYNC and MIDI jacks
[`others-visual:io-markers-sync-midi`]
- **To do:** add the small "I" and "O" marks above the SYNC and MIDI jacks in the vendored panel, and
  document the change in `src/vendor/loosand/README.md`.
- **Verify:** compare against the hardware-overview drawings.

### E16. Remember the UI state
[`tutorial-health:progress-partial`]
- **To do:** saved progress (`src/lib/progress.ts`, `version: 1`) covers lessons only. Add the last tab,
  the selected control in Explorar and the quiz score.
- **Keep compatible:** old saved data must still load. Add optional fields, or bump the version with a
  migration and a test.
- **Verify:** tests in `tests/progress.test.ts` for load, save and migration.

## F. Tests

### F1. Headless check: scenarios and quiz
[`tutorial-health:headless-check-gaps`]
- **Now:** `scripts/headless-check.mjs` never opens a Cenários card and only reveals a quiz answer.
- **To do:**
  - open every scenario card;
  - answer one combo question by clicking the panel;
  - answer one concept question right and one wrong.
- **Keep in mind:** questions are shuffled. Pick by the question text, the way the scratchpad scripts
  of the last session did.

### F2. Coverage beyond combos
[`tutorial-health:inventory-coverage-only-combos`]
- **Now:** the coverage test enforces only combos.
- **To do:** extend it to screen items, concepts and procedures from `research/inventory/`.
- **Mind the ids:** screen items do not keep the inventory ids that `CONTENT.md` asks for, so map them
  first or record exceptions in `content/coverage-exceptions/`.

## G. Open after the full-review fixes

The fix run applied 218 of the 239 findings of `research/full-review.json`, skipped 5 where the tutorial
was already right and deferred 16. A recheck of the applied fixes found 28 follow-up problems; 27 were
fixed and one was a false lead. `research/full-review-status.json` has the commit, the reason or what is
awaited for each finding id, and the follow-ups.

### G1. One provenance per item, but two sources in the text
[`cheatsheet:guide-provenance-song-erase-sound-number`,
`S-pages.modes-b:cheatsheet-sentences-under-guide-provenance-song`,
`S-pages.play-and-record-b:erase-note-step-provenance`, `cheatsheet:guide-provenance-sample-items`,
`S-pages.functions-a:cheatsheet-claims-inside-guide-items`,
`S-oss-structure-limits:sound-library-tabs-600-999`,
`S-pages.system:defaults-110-130-420-only-in-cheatsheet`, `third-apps:sample-import-rules-and-errors`]
- **Now:** many items are backed by the guide and carry one sentence from the cheat sheet or from an
  official app. The sentence says so in the text ("Segundo o cheat sheet"), but the item's `provenance`
  stays `guide`, because combos, concepts and topics hold a single provenance. Only control functions can
  override it.
- **Decide:** keep the inline attribution as the rule and write it into `tutorial/CONTENT.md`; or split
  each such sentence into its own item (`cs-` combos); or allow a provenance per sentence, which is a
  schema, UI and test change.
- Two additions wait for the same answer: the EP Sample Tool tabs for sounds 600 to 999 (app), and the
  defaults of codes 110, 130 and 420 (cheat sheet only).

### G2. Decisions about wording and labels
- **"OS 2.6" or "OS 2.5".** [`S-pages.index:guide-version-label-2-6-vs-2-5`] The guide header says
  "ver 2.6" but its newest what's-new section is OS 2.5. The answer changes `tutorial/CONTENT.md`,
  `src/App.tsx` and the combos tagged `2.5 ou 2.6`.
- **64 MB on the Supreme page.** [`S-pages.supreme:tech-specs-64mb-no-conflictnote`] Whether `tech-specs`
  gets a `conflictNote`. See also the needs-decision finding about the two board revisions.
- **Erase while playing: press or hold the pad.** [`S-pages.play-and-record-a:erase-while-playing-press-vs-hold`]
  The guide words it both ways (9.2 and 9.6) and the tutorial uses both. Pick one and apply it to the
  combo, the mode item, the controls, the quiz, the scenario and three lesson steps.
- **The MIC chip in `samplear#achar-microfone`.** [`S-pages.hardware-overview:achar-microfone-mic-press`]
  The step only points at the microphone, but the schema has no intent for that, so it says `press`.
  Accept it, add a `locate` intent (schema and UI), or drop the chip. The step that releases a pad (H1)
  waits for the same decision.
- **A card for syncing with a DAW.** [`cheatsheet:daw-clock-setup-missing`] The facts are in the cheat
  sheet only.

### G3. Deferred until someone checks the device
[`cheatsheet:mute-group-toggle-and-one-per-group`, `S-pages.whats-new-b:sair-song-play-exits-editor`,
`S-pages.modes-a:trim-y-end-vs-length`, `S-pages.whats-new-a:scissors-icon-also-marks-trim`]
Plausible findings whose verifier gave no correction, or said that only the device settles them. The
questions are in "Facts that need the device" below.

### G4. The needs-decision list
The 13 findings under `needsDecision` rest on the open-source projects, the reference tutorial or the old
guide PDF. They stay out until there is a provenance kind for community sources, which is a schema, UI and
test change of its own.

### G5. The OS 2.6 release notes
They exist only on `teenage.engineering/downloads/ep-133`, which the mirror lacks. No finding depended on
them. To use them, extend `sources/scraper/` and re-run it (needs network), then review the MIDI topics of
`system.json` against them.

### G6. Code that the fixes point to
- `src/views/Atalhos.tsx` has its own reading legend; it could get the HOLD!/TAP! explanation that the
  lesson step now has. [`S-pages.guide-conventions:hold-sequence-legend-incomplete`]
- `modes.json#keys` and `controls.json#KEYS` carry the same conflict note as `icon.keys-mode` and could
  name the icon-map caption too. This one is content, left out because it was outside the finding's item.
  [`screen:keys-icon-caption-chromatic`]

### G8. What the recheck did not settle
A fast model labelled 4,215 claims of the 358 edited items against the sections they cite: 3,781
supported, 238 uncited, 161 in a section the item does not cite and 35 contradicted. Only the labels inside
text that a fix wrote were read by hand, and almost all were limits of the check (icon-map captions exist
only as an image; quiz items have no sources). The labels on text that no fix touched were not examined.

## H. Open after the post-fix-review fixes

The fix run applied 63 of the 64 findings of `research/post-fix-review.json` and deferred one. The
reviewers and a recheck of the applied fixes found 24 follow-up problems: 21 were fixed, one was a false
lead and two stay open (H2). `research/post-fix-review-status.json` has the commit or what is awaited
for each finding id, and the follow-ups.

### H1. A step that releases a pad
[`cross.lessons-a:soltar-pad-intent-press`]
- **Now:** `samplear#soltar-pad` says "Solte o [PAD]" with intent `press`, because the schema has no
  intent for releasing a control.
- **Decide:** together with the `locate` intent of G2: accept `press` as the convention, add the intents
  (schema, UI and tests), or merge the step into the one before it.

### H2. One thing still written two ways
The fixes made these agree in the places they touched. The rest was outside every finding:
- **The PLAY icon.** "símbolo de play" in eight readouts of `lessons/baixo-e-melodia.json`,
  `lessons/primeiro-beat.json` and `situations.json`; "ícone de play" in the eleven that the fixes wrote
  or that already used it. Pick one.
- **The TIMING drawing.** `lessons/primeiro-beat.json#abrir-timing` and `screen.json#msg.note-interval`
  list MAIN, Q and FREE for drawing `65578b2d465b920b145a4eb2`. `situations.json#timing` lists only
  `icon.mode-main` and says the guide does not tell which of Q and FREE is lit on entering.
- **"pad de grupo" for a group button.** The chop, EQU and PTN texts now say "botão do grupo". The
  concepts `efeitos`, `sidechain` and `fader` still say "pad de grupo" for other gestures.
- **The case of the other source readouts.** `MIC` and `RSP` follow the drawings. `in` and `usb` stay
  lowercase in the same lists: no drawing was compared for them. Check the drawings, then apply the
  rule in `tutorial/CONTENT.md`.
- **Pattern length, stopped or playing.** The conflict notes of `primeiro-beat#resumo` and
  `baixo-e-melodia#gravar-baixo` now say the split is our reading; the tips of the same two steps give
  it as plain advice.
- **`sync` in a source note.** A source note of `scenarios.json#dois-ko2` describes the guide's steps as
  "ir até sync"; the display string is `syn`.

### H3. Not covered by this run
- The 237 readouts that the first fix run did not touch are still unchecked, as
  `research/post-fix-review.md` says.
- `quiz.json#q-104` says the EP Sample Tool shows its backup tip only when restoring a project. The fix
  marked the advice as ours; the claim about the app was not checked again in the app mirror.
- `tutorial/content/coverage-exceptions/` is an empty folder, so git does not keep it and the coverage
  test fails in a fresh checkout or worktree until the folder is created by hand.

## Known limitations left on purpose

- **Lessons:** the click feedback does not check order. "✓ Isso." appears once all the keys of the step
  have been clicked, in any order.
- **Modos:**
  - Hovering a combo row inside an item card and leaving it clears the panel back to the mode's enter
    keys, not to the item's keys. Fixing it needs a hover stack in the app context.
  - Mode item and situation screens are not drawn on the panel on hover; only the Visor presets draw
    on it.
- **Visor:** hovering the icon list clears the selected situation.
- **Mode screens not filled:**
  - change project: the drawing reads like "P" and "1" and could not be read for sure;
  - jump in tens: the drawing shows a partial number;
  - the MIDI page icon is not in `screen.json`;
  - the icon in the LEV drawing may not be `icon.fader`, which documents fader automation.
- **Lesson steps without `expect`:** 39 steps stay without one because the guide does not draw the
  display for them, they would repeat the previous step, or the drawing is ambiguous. The reasons by
  category are in the commit message of `ad9b21f`.

## Facts that need the device

The guide does not settle these; check them on a K.O. II before changing the text that hedges them:
- whether pressing KEYS again leaves KEYS mode;
- whether system codes 330/331 + ENTER apply directly;
- whether a pattern resample stops by itself;
- whether a quick ERASE + pad removes only the current step's note;
- whether a new project's default scale is chromatic;
- what the display shows for "high" and "ch.11";
- the USB sampling gesture (press vs hold; the tutorial follows the newer hold);
- whether cutting a song position keeps the scene (the tutorial follows the cheat sheet);
- whether the 0.42 / 3.88 values in the trim drawing are on the display or only drawing labels;
- whether MAIN stays lit while changing the octave in KEYS;
- which group's pattern sets the default length of a hands-free pattern resample;
- which group gets the new pattern when SHIFT + A is pressed;
- whether redoing a sample (SAMPLE again) discards the earlier take or leaves it in the library (the guide
  text and the cheat sheet disagree; the tutorial gives both);
- whether a pad can leave the mute group by pressing it again, and whether each group has a single mute
  group (cheat sheet only);
- whether PLAY in the song list editor also leaves the editor (cheat sheet only);
- whether the scissors icon also lights for a trimmed sound that was never chopped;
- which of minus and plus raises the octave in KEYS;
- whether the display writes the lock message, the resample source and the microphone source in capitals
  (the tutorial writes `LOK`, `RSP` and `MIC`, as the drawings do; the guide text writes `lok` and `rsp`);
- what holding a pad and pressing minus or plus does in timing correct while the sequencer plays;
- whether a slice count chosen in AUTO-CHOP is kept when the chop type is changed afterwards;
- which of minus and plus reaches the stereo `in` source, and how the display tells the two `in` apart;
- which group is selected after leaving CHOP when the slices went to another group;
- what still works while the device is in lock mode;
- whether the order of ERASE + FADER and the pad matters when erasing the fader automation of one pad;
- whether erasing a pattern needs a mode or the sequencer stopped.
